import 'package:flutter/material.dart';

import '../../core/demo_data.dart';

/// Home screen, mirroring the V14 prototype: balance card with demo
/// currency estimates, quick actions, demo rate row, recent activity.
/// All values are simulated.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key, required this.onGoToTab});

  /// Switches the shell to another bottom tab (1 Wallet, 2 Scan, 3 Rates).
  final ValueChanged<int> onGoToTab;

  String _fmt(double v) => v.toStringAsFixed(2).replaceAllMapped(
        RegExp(r'(\d)(?=(\d{3})+\.)'),
        (m) => '${m[1]},',
      );

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: const Color(0xFF07332F),
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Telo. balance',
                    style: TextStyle(color: Colors.white70)),
                const SizedBox(height: 8),
                Text(
                  '${_fmt(DemoData.balanceUsdc)} USDC',
                  style: theme.textTheme.headlineMedium
                      ?.copyWith(color: Colors.white),
                ),
                const SizedBox(height: 4),
                const Text('Estimated value · Demo rates',
                    style: TextStyle(color: Colors.white70)),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 24,
                  children: [
                    for (final entry in DemoData.rates.entries)
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(entry.key,
                              style: const TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.bold)),
                          Text(
                            '${DemoData.symbols[entry.key]}'
                            '${_fmt(DemoData.balanceUsdc * entry.value)}',
                            style: const TextStyle(color: Colors.white70),
                          ),
                        ],
                      ),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _QuickAction(
              icon: Icons.qr_code_scanner,
              label: 'Scan & Pay',
              onTap: () => onGoToTab(2),
            ),
            _QuickAction(
              icon: Icons.arrow_upward,
              label: 'Send',
              onTap: () => onGoToTab(1),
            ),
            _QuickAction(
              icon: Icons.arrow_downward,
              label: 'Receive',
              onTap: () => onGoToTab(1),
            ),
            _QuickAction(
              icon: Icons.add,
              label: 'Top up',
              onTap: () => onGoToTab(1),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          child: ListTile(
            leading: const Text('🇹🇭', style: TextStyle(fontSize: 24)),
            title: const Text('Thai baht'),
            subtitle: const Text('Demo rate'),
            trailing: Text(
                '1 USDC = ฿${DemoData.rates['THB']!.toStringAsFixed(2)}  ›'),
            onTap: () => onGoToTab(3),
          ),
        ),
        const SizedBox(height: 24),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Recent activity', style: theme.textTheme.titleMedium),
            const Text('Bangkok time'),
          ],
        ),
        const SizedBox(height: 8),
        const Card(
          child: ListTile(
            leading: Icon(Icons.receipt_long_outlined),
            title: Text('No activity yet'),
            subtitle: Text('Simulated payments will appear here'),
          ),
        ),
      ],
    );
  }
}

class _QuickAction extends StatelessWidget {
  const _QuickAction({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: Column(
          children: [
            CircleAvatar(child: Icon(icon)),
            const SizedBox(height: 6),
            Text(label),
          ],
        ),
      ),
    );
  }
}
