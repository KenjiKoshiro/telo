import 'package:flutter/material.dart';

/// Activity screen: simulated transaction history with filters,
/// mirroring the V14 prototype ledger. Sample data only.
class ActivityScreen extends StatefulWidget {
  const ActivityScreen({super.key});

  @override
  State<ActivityScreen> createState() => _ActivityScreenState();
}

enum _Kind { payment, topUp, transfer }

class _Entry {
  const _Entry(this.title, this.stamp, this.usdc, this.kind, this.detail);
  final String title;
  final String stamp;
  final double usdc;
  final _Kind kind;
  final String detail;
}

class _ActivityScreenState extends State<ActivityScreen> {
  static const _entries = <_Entry>[
    _Entry('Siam Coffee', 'Dec 24 · 19:42', -4.00, _Kind.payment,
        '฿140.00 · QR payment · TELO fee 0'),
    _Entry('Riverside Kitchen', 'Dec 24 · 12:16', -15.00, _Kind.payment,
        '฿525.00 · QR payment · TELO fee 0'),
    _Entry('Card top up', 'Dec 23 · 16:08', 250.00, _Kind.topUp,
        'Visa •••• 4242 · 1% top-up fee applied (demo)'),
    _Entry('Alex Tan', 'Dec 21 · 10:33', -25.00, _Kind.transfer,
        'Sent to TELO user (simulated)'),
    _Entry('Lotus Market', 'Dec 19 · 18:25', -9.00, _Kind.payment,
        '฿315.00 · QR payment · TELO fee 0'),
    _Entry('Nina Lee', 'Dec 18 · 09:13', 40.00, _Kind.transfer,
        'Received from TELO user (simulated)'),
    _Entry('Bangkok Bites', 'Dec 16 · 12:07', -6.00, _Kind.payment,
        '฿210.00 · QR payment · TELO fee 0'),
  ];

  _Kind? _filter;

  IconData _icon(_Kind kind) => switch (kind) {
        _Kind.payment => Icons.qr_code_scanner,
        _Kind.topUp => Icons.add_card,
        _Kind.transfer => Icons.swap_horiz,
      };

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final shown = _filter == null
        ? _entries
        : _entries.where((e) => e.kind == _filter).toList();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Activity', style: theme.textTheme.titleLarge),
            const Text('Bangkok time'),
          ],
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [
            ChoiceChip(
              label: const Text('All'),
              selected: _filter == null,
              onSelected: (_) => setState(() => _filter = null),
            ),
            ChoiceChip(
              label: const Text('Payments'),
              selected: _filter == _Kind.payment,
              onSelected: (_) => setState(() => _filter = _Kind.payment),
            ),
            ChoiceChip(
              label: const Text('Top ups'),
              selected: _filter == _Kind.topUp,
              onSelected: (_) => setState(() => _filter = _Kind.topUp),
            ),
            ChoiceChip(
              label: const Text('Transfers'),
              selected: _filter == _Kind.transfer,
              onSelected: (_) => setState(() => _filter = _Kind.transfer),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              for (var i = 0; i < shown.length; i++) ...[
                ExpansionTile(
                  leading: CircleAvatar(child: Icon(_icon(shown[i].kind))),
                  title: Text(shown[i].title),
                  subtitle: Text(shown[i].stamp),
                  trailing: Text(
                    '${shown[i].usdc >= 0 ? '+' : ''}'
                    '${shown[i].usdc.toStringAsFixed(2)} USDC',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: shown[i].usdc >= 0
                          ? const Color(0xFF00816E)
                          : null,
                    ),
                  ),
                  children: [
                    ListTile(title: Text(shown[i].detail)),
                  ],
                ),
                if (i != shown.length - 1) const Divider(height: 1),
              ],
              if (shown.isEmpty)
                const ListTile(title: Text('Nothing here yet')),
            ],
          ),
        ),
        const SizedBox(height: 8),
        const Text('Sample history · Simulation only'),
      ],
    );
  }
}
