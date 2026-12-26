import 'package:flutter/material.dart';

import '../../core/backend.dart';
import '../../core/demo_data.dart';

/// Scan & Pay screen, mirroring the V14 prototype: camera-off demo
/// frame, rotating sample QR codes, then a review step showing the
/// THB amount, demo rate, USDC cost, and zero TELO payment fee.
/// Fully simulated — no camera, no real payment.
class ScanScreen extends StatefulWidget {
  const ScanScreen({super.key});

  @override
  State<ScanScreen> createState() => _ScanScreenState();
}

class _SampleMerchant {
  const _SampleMerchant(this.name, this.thb);
  final String name;
  final double thb;
}

class _ScanScreenState extends State<ScanScreen> {
  static const _samples = <_SampleMerchant>[
    _SampleMerchant('Sukhumvit Café', 340),
    _SampleMerchant('Chatuchak Market Stall', 700),
    _SampleMerchant('Bangkok Ride', 175),
  ];

  int _sampleIndex = 0;
  _SampleMerchant? _reviewing;
  bool _paid = false;

  void _scanSample() {
    setState(() {
      _reviewing = _samples[_sampleIndex];
      _sampleIndex = (_sampleIndex + 1) % _samples.length;
      _paid = false;
    });
  }

  void _reset() => setState(() {
        _reviewing = null;
        _paid = false;
      });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final merchant = _reviewing;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Scan & Pay', style: theme.textTheme.titleLarge),
        const SizedBox(height: 12),
        if (merchant == null) ...[
          Card(
            color: const Color(0xFF07332F),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  const Text(
                    'Center the merchant QR in the frame',
                    style: TextStyle(
                        color: Colors.white, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 20),
                  Container(
                    width: 180,
                    height: 180,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.qr_code_2,
                        size: 140, color: Color(0xFF103736)),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Camera off · Demo sample ${_sampleIndex + 1} of 3',
                    style: const TextStyle(color: Colors.white70),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          const Text('Sample codes rotate after each scan.'),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: _scanSample,
            child: const Text('Scan sample QR'),
          ),
        ] else if (!_paid) ...[
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Review payment', style: theme.textTheme.titleMedium),
                  const SizedBox(height: 16),
                  _row('Recipient', merchant.name),
                  _row('Amount', '฿${merchant.thb.toStringAsFixed(2)}'),
                  _row('Demo rate',
                      '1 USDC = ฿${DemoData.rates['THB']!.toStringAsFixed(2)}'),
                  _row(
                    'You pay',
                    '${(merchant.thb / DemoData.rates['THB']!).toStringAsFixed(2)} USDC',
                  ),
                  _row('TELO fee', '0.00 USDC'),
                  const SizedBox(height: 8),
                  const Text(
                    'Simulation only. The merchant would receive THB '
                    'through a licensed partner in production.',
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () async {
                await Backend.payMerchant(merchant.name, merchant.thb);
                if (mounted) setState(() => _paid = true);
              },
            child: const Text('Pay (simulated)'),
          ),
          TextButton(onPressed: _reset, child: const Text('Cancel')),
        ] else ...[
          Card(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                children: [
                  const Icon(Icons.check_circle,
                      size: 56, color: Color(0xFF00816E)),
                  const SizedBox(height: 12),
                  Text('Paid (simulated)',
                      style: theme.textTheme.titleMedium),
                  const SizedBox(height: 8),
                  Text(
                    '${merchant.name} · ฿${merchant.thb.toStringAsFixed(2)} · '
                    '${(merchant.thb / DemoData.rates['THB']!).toStringAsFixed(2)} USDC',
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          FilledButton(onPressed: _reset, child: const Text('Done')),
        ],
      ],
    );
  }

  Widget _row(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
