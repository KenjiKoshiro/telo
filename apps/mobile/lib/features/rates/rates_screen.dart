import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/demo_data.dart';

/// Rates screen: demo exchange rates and a USDC converter.
/// Rates are sample data, not live quotes.
class RatesScreen extends StatefulWidget {
  const RatesScreen({super.key});

  @override
  State<RatesScreen> createState() => _RatesScreenState();
}

class _RatesScreenState extends State<RatesScreen> {
  final _controller = TextEditingController(text: '100');
  String _currency = 'THB';

  static const _names = {
    'THB': ('🇹🇭', 'Thai baht'),
    'MYR': ('🇲🇾', 'Malaysian ringgit'),
    'SGD': ('🇸🇬', 'Singapore dollar'),
  };

  double get _usdc => double.tryParse(_controller.text) ?? 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final rate = DemoData.rates[_currency]!;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Rates', style: theme.textTheme.titleLarge),
        const SizedBox(height: 4),
        const Text('Demo rates, not live quotes.'),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              for (final entry in DemoData.rates.entries) ...[
                ListTile(
                  leading: Text(_names[entry.key]!.$1,
                      style: const TextStyle(fontSize: 24)),
                  title: Text(_names[entry.key]!.$2),
                  subtitle: Text(entry.key),
                  trailing: Text(
                    '1 USDC = ${DemoData.symbols[entry.key]}'
                    '${entry.value.toStringAsFixed(2)}',
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  selected: _currency == entry.key,
                  onTap: () => setState(() => _currency = entry.key),
                ),
                if (entry.key != DemoData.rates.keys.last)
                  const Divider(height: 1),
              ],
            ],
          ),
        ),
        const SizedBox(height: 24),
        Text('Converter', style: theme.textTheme.titleMedium),
        const SizedBox(height: 12),
        TextField(
          controller: _controller,
          keyboardType: const TextInputType.numberWithOptions(decimal: true),
          inputFormatters: [
            FilteringTextInputFormatter.allow(RegExp(r'[0-9.]')),
          ],
          decoration: const InputDecoration(
            labelText: 'USDC amount',
            border: OutlineInputBorder(),
            suffixText: 'USDC',
          ),
          onChanged: (_) => setState(() {}),
        ),
        const SizedBox(height: 12),
        Card(
          color: const Color(0xFF07332F),
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'You get (demo)',
                  style: TextStyle(color: Colors.white70),
                ),
                const SizedBox(height: 8),
                Text(
                  '${DemoData.symbols[_currency]}'
                  '${(_usdc * rate).toStringAsFixed(2)} $_currency',
                  style: theme.textTheme.headlineSmall
                      ?.copyWith(color: Colors.white),
                ),
                const SizedBox(height: 4),
                Text(
                  'At demo rate 1 USDC = '
                  '${DemoData.symbols[_currency]}${rate.toStringAsFixed(2)} · '
                  'TELO payment fee 0',
                  style: const TextStyle(color: Colors.white70),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
