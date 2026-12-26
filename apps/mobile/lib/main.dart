import 'package:flutter/material.dart';

import 'core/backend.dart';
import 'features/activity/activity_screen.dart';
import 'features/auth/auth_gate_screen.dart';
import 'features/home/home_screen.dart';
import 'features/rates/rates_screen.dart';
import 'features/scan/scan_screen.dart';
import 'features/wallet/wallet_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Backend.init();
  runApp(const TeloApp());
}

/// TELO app shell.
///
/// Screens are added one at a time to mirror the V14 prototype:
/// Home, Wallet, Scan, Rates, Activity. Everything is simulated —
/// no real funds, KYC, or settlement.
class TeloApp extends StatelessWidget {
  const TeloApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'TELO',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF07332F)),
        useMaterial3: true,
      ),
      home: const TeloShell(),
    );
  }
}

class TeloShell extends StatefulWidget {
  const TeloShell({super.key});

  @override
  State<TeloShell> createState() => _TeloShellState();
}

class _TeloShellState extends State<TeloShell> {
  int _index = 0;
  String? _user;

  static const _tabs = <(IconData, String)>[
    (Icons.home_outlined, 'Home'),
    (Icons.account_balance_wallet_outlined, 'Wallet'),
    (Icons.qr_code_scanner, 'Scan'),
    (Icons.currency_exchange, 'Rates'),
    (Icons.receipt_long_outlined, 'Activity'),
  ];

  @override
  Widget build(BuildContext context) {
    if (_user == null) {
      return AuthGateScreen(
        onUnlocked: (name) {
          setState(() => _user = name);
          Backend.onVerified(name);
        },
      );
    }
    return Scaffold(
      appBar: AppBar(
        title: const Text('telo.'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: Chip(label: Text('$_user · Verified demo')),
          ),
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
            onPressed: () {
              Backend.signOut();
              setState(() {
                _user = null;
                _index = 0;
              });
            },
          ),
        ],
      ),
      body: _index == 0
          ? HomeScreen(onGoToTab: (i) => setState(() => _index = i))
          : _index == 1
              ? WalletScreen(onGoToTab: (i) => setState(() => _index = i))
              : _index == 2
                  ? const ScanScreen()
                  : _index == 3
                      ? const RatesScreen()
                      : const ActivityScreen(),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: [
          for (final tab in _tabs)
            NavigationDestination(icon: Icon(tab.$1), label: tab.$2),
        ],
      ),
    );
  }
}
