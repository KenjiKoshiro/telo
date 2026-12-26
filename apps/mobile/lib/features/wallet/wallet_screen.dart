import 'package:flutter/material.dart';

import '../../core/demo_data.dart';

/// Wallet screen, mirroring the V14 prototype: primary Telo wallet,
/// simulated external (Coinbase) wallet, transfer between wallets,
/// and Scan & Pay / Send / Receive services. All simulated.
class WalletScreen extends StatelessWidget {
  const WalletScreen({super.key, required this.onGoToTab});

  /// Switches the shell to another bottom tab (2 = Scan).
  final ValueChanged<int> onGoToTab;

  String _fmt(double v) => v.toStringAsFixed(2).replaceAllMapped(
        RegExp(r'(\d)(?=(\d{3})+\.)'),
        (m) => '${m[1]},',
      );

  void _soon(BuildContext context, String what) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$what — coming in a later step (simulated)')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('My wallets', style: theme.textTheme.titleLarge),
        const SizedBox(height: 12),
        Card(
          color: const Color(0xFF07332F),
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Telo. wallet',
                        style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold)),
                    Text('● Primary',
                        style: TextStyle(color: Colors.white70)),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  '${_fmt(DemoData.balanceUsdc)} USDC',
                  style: theme.textTheme.headlineMedium
                      ?.copyWith(color: Colors.white),
                ),
                const SizedBox(height: 4),
                const Text('Available for payments and transfers',
                    style: TextStyle(color: Colors.white70)),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: () => _soon(context, 'Top up'),
                  child: const Text('Top up'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),
        Text('External wallet', style: theme.textTheme.titleMedium),
        const SizedBox(height: 8),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: CircleAvatar(child: Text('C')),
                  title: Text('Coinbase Wallet'),
                  subtitle: Text('Simulated connection'),
                ),
                Text(
                  '${_fmt(DemoData.externalBalanceUsdc)} USDC',
                  style: theme.textTheme.headlineSmall,
                ),
                const SizedBox(height: 4),
                const Text('Available for payments and transfers'),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        OutlinedButton(
          onPressed: () => _soon(context, 'Transfer between wallets'),
          child: const Text('Transfer between wallets'),
        ),
        const SizedBox(height: 24),
        Text('Telo. services', style: theme.textTheme.titleMedium),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.qr_code_scanner),
                title: const Text('Scan & Pay'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => onGoToTab(2),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.arrow_upward),
                title: const Text('Send'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => _soon(context, 'Send'),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.arrow_downward),
                title: const Text('Receive'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => _soon(context, 'Receive'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
