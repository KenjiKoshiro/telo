import 'dart:convert';
import 'dart:math';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';

import 'backend_config.dart';

/// TELO backend wiring: real Supabase account/records and real FCM
/// phone push; KYC approval, demo USDC, and merchant settlement stay
/// simulated. UI is unchanged — this runs behind the existing screens.
///
/// Flow after the demo KYC gate unlocks:
///   sign in demo traveler -> POST /demo-account (welcome noti queued)
///   -> request notification permission + register FCM token
///   -> POST /kyc/demo-verify (congratulations noti; dispatcher then
///      sends both queued pushes to this phone)

const _firebaseOptions = FirebaseOptions(
  apiKey: 'AIzaSyBVcEkYdnz_2yE-GQRzG9N7jYLxt90UKR0',
  appId: '1:415044478670:android:489f3adac9c2c4861bd29f',
  messagingSenderId: '415044478670',
  projectId: 'telo-3dc46',
  storageBucket: 'telo-3dc46.firebasestorage.app',
);

final _localNotifications = FlutterLocalNotificationsPlugin();

const _channel = AndroidNotificationChannel(
  'telo_transactions',
  'TELO transactions',
  description: 'Welcome, KYC, payment and transfer notifications',
  importance: Importance.high,
);

@pragma('vm:entry-point')
Future<void> _backgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(options: _firebaseOptions);
  // Android displays notification messages itself in the background;
  // nothing else to do here for the demo.
}

class Backend {
  static bool _ready = false;
  static bool _tokenListenerOn = false;

  static SupabaseClient get _db => Supabase.instance.client;

  static Future<void> init() async {
    if (_ready) return;
    try {
      await Firebase.initializeApp(options: _firebaseOptions);
      FirebaseMessaging.onBackgroundMessage(_backgroundHandler);
      await _localNotifications.initialize(
        settings: const InitializationSettings(
          android: AndroidInitializationSettings('@mipmap/ic_launcher'),
        ),
      );
      await _localNotifications
          .resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(_channel);
      FirebaseMessaging.onMessage.listen(_showForeground);
      await Supabase.initialize(
        url: BackendConfig.supabaseUrl,
        publishableKey: BackendConfig.supabaseAnonKey,
      );
      _ready = true;
    } catch (e) {
      debugPrint('Backend init failed (demo continues offline): $e');
    }
  }

  static Future<void> _showForeground(RemoteMessage message) async {
    final n = message.notification;
    if (n == null) return;
    await _localNotifications.show(
      id: message.hashCode,
      title: n.title,
      body: n.body,
      notificationDetails: NotificationDetails(
        android: AndroidNotificationDetails(
          _channel.id,
          _channel.name,
          channelDescription: _channel.description,
          importance: Importance.high,
          priority: Priority.high,
          icon: '@mipmap/ic_launcher',
        ),
      ),
    );
  }

  static Future<Map<String, dynamic>?> _api(
    String path, [
    Map<String, dynamic> body = const {},
  ]) async {
    final token = _db.auth.currentSession?.accessToken;
    if (token == null) return null;
    try {
      final res = await http.post(
        Uri.parse('${BackendConfig.apiBase}$path'),
        headers: {
          'apikey': BackendConfig.supabaseAnonKey,
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
        body: jsonEncode(body),
      );
      debugPrint('API $path -> ${res.statusCode}');
      return res.statusCode == 200
          ? jsonDecode(res.body) as Map<String, dynamic>
          : null;
    } catch (e) {
      debugPrint('API $path failed: $e');
      return null;
    }
  }

  static Future<void> _registerDevice() async {
    try {
      final messaging = FirebaseMessaging.instance;
      await messaging.requestPermission(alert: true, badge: true, sound: true);
      final token = await messaging.getToken();
      if (token != null) {
        await _api('/devices/register',
            {'fcm_token': token, 'platform': 'android'});
      }
      if (!_tokenListenerOn) {
        _tokenListenerOn = true;
        messaging.onTokenRefresh.listen((t) =>
            _api('/devices/register', {'fcm_token': t, 'platform': 'android'}));
      }
    } catch (e) {
      debugPrint('Device registration failed: $e');
    }
  }

  /// Called when the demo KYC gate unlocks. Best-effort: the demo UI
  /// keeps working even if the network is unavailable.
  static Future<void> onVerified(String name) async {
    await init();
    if (!_ready) return;
    final email = BackendConfig.demoEmails[name];
    if (email == null) return;
    try {
      if (_db.auth.currentUser?.email != email) {
        await _db.auth.signOut();
        await _db.auth.signInWithPassword(
          email: email,
          password: BackendConfig.demoPassword,
        );
      }
      await _api('/demo-account', {'full_name': name});
      await _registerDevice();
      await _api('/kyc/demo-verify');
    } catch (e) {
      debugPrint('Backend onVerified failed: $e');
    }
  }

  /// Pay a sample merchant through the backend so the payment is a
  /// real DB record and the payment push is sent. Returns false when
  /// offline/not signed in; the UI still shows the simulated result.
  // One idempotency key per payment intent (same merchant + amount).
  // The key is kept until the payment succeeds, so a double-tap, retry
  // or timeout-then-retry replays the original result server-side
  // instead of debiting twice. A different merchant/amount is a new
  // intent and gets a fresh key.
  static String? _payIntentKey;
  static String? _payIntentFingerprint;
  static Future<bool>? _payInFlight;

  static String _newIdempotencyKey() {
    final r = Random.secure();
    final bytes = List<int>.generate(16, (_) => r.nextInt(256));
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // UUID v4
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    final hex = bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join();
    return '${hex.substring(0, 8)}-${hex.substring(8, 12)}-'
        '${hex.substring(12, 16)}-${hex.substring(16, 20)}-'
        '${hex.substring(20)}';
  }

  static Future<bool> payMerchant(String merchantName, double amountThb) {
    final fingerprint = '$merchantName|$amountThb';
    // Double-tap while a payment is in flight joins the same intent.
    if (_payInFlight != null && _payIntentFingerprint == fingerprint) {
      return _payInFlight!;
    }
    if (_payIntentFingerprint != fingerprint) {
      _payIntentFingerprint = fingerprint;
      _payIntentKey = _newIdempotencyKey();
    }
    final future = _payMerchantOnce(merchantName, amountThb);
    _payInFlight = future;
    return future.whenComplete(() {
      if (identical(_payInFlight, future)) _payInFlight = null;
    });
  }

  static Future<bool> _payMerchantOnce(
      String merchantName, double amountThb) async {
    if (!_ready || _db.auth.currentSession == null) return false;
    try {
      final merchants =
          await _db.from('merchants').select('id,name') as List<dynamic>;
      final match = merchants.cast<Map<String, dynamic>>().firstWhere(
            (m) => m['name'] == merchantName,
            orElse: () => <String, dynamic>{},
          );
      if (match.isEmpty) return false;
      final res = await _api('/wallet/pay', {
        'merchant_id': match['id'],
        'amount_thb': amountThb,
        'idempotency_key': _payIntentKey,
      });
      final ok = res?['ok'] == true;
      if (ok) {
        // Intent resolved; the next payment gets a fresh key.
        _payIntentKey = null;
        _payIntentFingerprint = null;
      }
      return ok;
    } catch (e) {
      debugPrint('Backend pay failed: $e');
      return false;
    }
  }

  static Future<void> signOut() async {
    if (!_ready) return;
    try {
      await _db.auth.signOut();
    } catch (_) {}
  }
}
