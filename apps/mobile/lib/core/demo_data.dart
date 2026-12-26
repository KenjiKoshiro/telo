/// Shared demo data for the TELO prototype app.
///
/// Everything here is simulated sample data — no real funds, rates,
/// or settlement. Demo rate mirrors the V14 prototype.
class DemoData {
  DemoData._();

  static const double balanceUsdc = 1250.00;
  static const double externalBalanceUsdc = 350.00;

  /// Demo exchange rates per 1 USDC (not live quotes).
  static const Map<String, double> rates = {
    'THB': 35.00,
    'MYR': 4.70,
    'SGD': 1.34,
  };

  static const Map<String, String> symbols = {
    'THB': '฿',
    'MYR': 'RM',
    'SGD': r'S$',
  };
}
