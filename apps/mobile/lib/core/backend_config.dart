// TELO backend client config. The Supabase anon/publishable key is a
// public client identifier; row-level security + Edge Functions guard
// the data. Service-role and FCM secrets never ship in the app.
class BackendConfig {
  static const supabaseUrl = 'https://xqyiwixwcntajijuuelq.supabase.co';
  static const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxeWl3aXh3Y250YWppanV1ZWxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyNjc0MDMsImV4cCI6MjExMzg0MzQwM30.xysLQLZ9yoJ9gJtbReX7Gw2R6h_J9_CYwtu-XM6zRAM';
  static const apiBase = '$supabaseUrl/functions/v1/api';
  static const dispatchUrl = '$supabaseUrl/functions/v1/dispatch-notifications';

  // Pre-created demo traveler accounts (simulation only). Public
  // sign-up is not used in the demo build.
  static const demoPassword = 'TeloDemo2026!';
  static const demoEmails = <String, String>{
    'Alex Tan': 'telo.alex@example.com',
    'Maya Lin': 'telo.maya@example.com',
    'Narin Dee': 'telo.narin@example.com',
  };
}
