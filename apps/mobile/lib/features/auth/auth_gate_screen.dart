import 'package:flutter/material.dart';

/// Login + KYC gate, mirroring the V14 prototype: sample traveler
/// accounts, simulated sign-up / Google sign-in / password reset,
/// then a 4-step simulated identity check that unlocks the wallet.
/// No real credentials, ID, files, or camera are used.
class AuthGateScreen extends StatefulWidget {
  const AuthGateScreen({super.key, required this.onUnlocked});

  /// Called with the verified sample traveler's name.
  final ValueChanged<String> onUnlocked;

  @override
  State<AuthGateScreen> createState() => _AuthGateScreenState();
}

class _Traveler {
  const _Traveler(this.name, this.email, this.dob, this.nationality);
  final String name;
  final String email;
  final String dob;
  final String nationality;
}

enum _Stage { login, signup, google, recovery, locked, kyc }

class _AuthGateScreenState extends State<AuthGateScreen> {
  static const _travelers = <_Traveler>[
    _Traveler('Alex Tan', 'alex@example.test', '12 Apr 1996', 'Singapore'),
    _Traveler('Maya Lin', 'maya@example.test', '07 Sep 1994', 'Malaysia'),
    _Traveler('Narin Dee', 'narin@example.test', '15 Jun 1998', 'Thailand'),
  ];

  int _person = 0;
  _Stage _stage = _Stage.login;
  int _recoveryStep = 0;
  int _kycStep = 1;
  bool _passport = false;
  bool _selfie = false;
  bool _resetDone = false;

  _Traveler get _profile => _travelers[_person];

  void _begin() => setState(() {
        _stage = _Stage.locked;
        _passport = false;
        _selfie = false;
      });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('telo.')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: switch (_stage) {
          _Stage.login => _login(signup: false),
          _Stage.signup => _login(signup: true),
          _Stage.google => _google(),
          _Stage.recovery => _recovery(),
          _Stage.locked => _locked(),
          _Stage.kyc => _kyc(),
        },
      ),
    );
  }

  Widget _banner(String title, String caption) {
    return Card(
      color: const Color(0xFF07332F),
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title,
                style: Theme.of(context)
                    .textTheme
                    .headlineSmall
                    ?.copyWith(color: Colors.white)),
            const SizedBox(height: 4),
            Text(caption, style: const TextStyle(color: Colors.white70)),
          ],
        ),
      ),
    );
  }

  Widget _picker() {
    return DropdownButtonFormField<int>(
      initialValue: _person,
      decoration: const InputDecoration(
        labelText: 'Sample traveler',
        border: OutlineInputBorder(),
      ),
      items: [
        for (var i = 0; i < _travelers.length; i++)
          DropdownMenuItem(value: i, child: Text(_travelers[i].name)),
      ],
      onChanged: (v) => setState(() {
        _person = v ?? 0;
        _passport = false;
        _selfie = false;
      }),
    );
  }

  Widget _field(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(top: 12),
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: label,
          border: const OutlineInputBorder(),
        ),
        child: Text(value),
      ),
    );
  }

  List<Widget> _login({required bool signup}) {
    return [
      _banner(
        signup ? 'Join Telo.' : 'Welcome back.',
        signup
            ? 'Create a sample travel wallet.'
            : 'Your travel wallet, wherever you land.',
      ),
      const SizedBox(height: 16),
      if (_resetDone && !signup)
        const Card(
          child: ListTile(
            leading: Icon(Icons.check_circle, color: Color(0xFF00816E)),
            title: Text(
                'Demo password reset. Your new sample password is ready.'),
          ),
        ),
      Text(signup ? 'Sign up' : 'Log in',
          style: Theme.of(context).textTheme.titleLarge),
      const Text(
          'Offline demo · Use the sample accounts below. No personal details required.'),
      const SizedBox(height: 12),
      _picker(),
      _field('Email', _profile.email),
      _field('Sample password', _resetDone ? '••••••••••••' : '••••••••'),
      const SizedBox(height: 12),
      if (signup)
        const Text(
            'Creating a demo account starts a fresh wallet. Complete identity verification to unlock it.')
      else
        Align(
          alignment: Alignment.centerLeft,
          child: TextButton(
            onPressed: () => setState(() {
              _stage = _Stage.recovery;
              _recoveryStep = 0;
            }),
            child: const Text('Forgot password?'),
          ),
        ),
      const SizedBox(height: 12),
      FilledButton(
        onPressed: _begin,
        child: Text(signup ? 'Create demo account' : 'Log in with demo account'),
      ),
      const SizedBox(height: 8),
      OutlinedButton(
        onPressed: () => setState(() => _stage = _Stage.google),
        child: const Text('G  Continue with Google · Demo'),
      ),
      TextButton(
        onPressed: () => setState(() {
          if (signup) {
            _stage = _Stage.login;
          } else {
            _person = 1;
            _stage = _Stage.signup;
          }
        }),
        child: Text(signup ? 'Back to log in' : 'New to Telo? Sign up'),
      ),
    ];
  }

  List<Widget> _google() {
    return [
      _banner('Choose an account', 'Google sign-in · Simulation'),
      const SizedBox(height: 16),
      const Text('Sample profiles only. No Google connection.'),
      const SizedBox(height: 12),
      for (var i = 0; i < _travelers.length; i++) ...[
        OutlinedButton(
          onPressed: () {
            _person = i;
            _begin();
          },
          child: Text('${_travelers[i].name}\n${_travelers[i].email}'),
        ),
        const SizedBox(height: 8),
      ],
      TextButton(
        onPressed: () => setState(() => _stage = _Stage.login),
        child: const Text('Back to log in'),
      ),
    ];
  }

  List<Widget> _recovery() {
    const titles = ['Reset password', 'Check your inbox', 'New password'];
    return [
      _banner(titles[_recoveryStep], 'Simulated reset · No email is sent.'),
      const SizedBox(height: 16),
      if (_recoveryStep == 0) ...[
        _picker(),
        _field('Demo email', _profile.email),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () => setState(() => _recoveryStep = 1),
          child: const Text('Send reset link'),
        ),
      ] else if (_recoveryStep == 1) ...[
        Text('Sample reset link for ${_profile.email}'),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () => setState(() => _recoveryStep = 2),
          child: const Text('Open simulated reset link'),
        ),
      ] else ...[
        _field('New sample password', '••••••••••••'),
        _field('Confirm sample password', '••••••••••••'),
        const SizedBox(height: 12),
        const Text(
            'These placeholders simulate a matching pair. No password is saved.'),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () => setState(() {
            _resetDone = true;
            _stage = _Stage.login;
          }),
          child: const Text('Reset password'),
        ),
      ],
      TextButton(
        onPressed: () => setState(() => _stage = _Stage.login),
        child: const Text('Back to log in'),
      ),
    ];
  }

  List<Widget> _locked() {
    const steps = ['Personal details', 'Passport', 'Selfie', 'Review'];
    return [
      _banner('Wallet locked', 'Identity verification required'),
      const SizedBox(height: 16),
      Text('Hi, ${_profile.name}',
          style: Theme.of(context).textTheme.titleLarge),
      const Text('Complete four quick demo steps to open your Telo wallet.'),
      const SizedBox(height: 12),
      for (var i = 0; i < steps.length; i++)
        ListTile(
          leading: CircleAvatar(child: Text('${i + 1}')),
          title: Text(steps[i]),
        ),
      const Text('No real ID, file or camera access is needed.'),
      const SizedBox(height: 12),
      FilledButton(
        onPressed: () => setState(() {
          _stage = _Stage.kyc;
          _kycStep = 1;
        }),
        child: const Text('Start verification'),
      ),
    ];
  }

  Widget _detail(String key, String value) {
    return ListTile(
      title: Text(key),
      trailing: Text(value,
          style: const TextStyle(fontWeight: FontWeight.bold)),
    );
  }

  List<Widget> _kyc() {
    const titles = [
      'Personal details',
      'Passport upload',
      'Take a selfie',
      'Review details',
    ];
    final details = Card(
      child: Column(
        children: [
          _detail('Full name', _profile.name),
          _detail('Date of birth', _profile.dob),
          _detail('Nationality', _profile.nationality),
          _detail('Email', _profile.email),
          if (_kycStep == 4) ...[
            _detail('Passport', 'DEMO-00${_person + 1}'),
            _detail('Selfie', 'Sample captured'),
          ],
        ],
      ),
    );
    final ready = _kycStep == 2 ? _passport : _selfie;
    return [
      Text('IDENTITY CHECK · $_kycStep / 4'),
      const SizedBox(height: 8),
      LinearProgressIndicator(value: _kycStep / 4),
      const SizedBox(height: 16),
      Text(titles[_kycStep - 1],
          style: Theme.of(context).textTheme.headlineSmall),
      const SizedBox(height: 12),
      if (_kycStep == 1) ...[
        const Text('Check the fictional details for your selected profile.'),
        const SizedBox(height: 12),
        details,
      ] else if (_kycStep == 4) ...[
        const Text('Review this sample identity before unlocking your wallet.'),
        const SizedBox(height: 12),
        details,
        const SizedBox(height: 12),
        const Text(
            'Verification is simulated locally. Nothing is submitted to an identity service.'),
      ] else ...[
        Text(_kycStep == 2
            ? 'Use the sample passport. No files will be opened.'
            : 'Use the sample portrait. Your camera stays off.'),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                Icon(
                  _kycStep == 2 ? Icons.badge_outlined : Icons.face_outlined,
                  size: 72,
                ),
                const SizedBox(height: 12),
                Text(_profile.name,
                    style: const TextStyle(fontWeight: FontWeight.bold)),
                Text(_kycStep == 2
                    ? 'DEMO-00${_person + 1}'
                    : 'Portrait placeholder'),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (ready)
          Text(
            _kycStep == 2
                ? '✓ Sample passport attached'
                : '✓ Sample selfie captured',
            style: const TextStyle(color: Color(0xFF00816E)),
          )
        else
          OutlinedButton(
            onPressed: () => setState(() {
              if (_kycStep == 2) {
                _passport = true;
              } else {
                _selfie = true;
              }
            }),
            child: Text(_kycStep == 2
                ? 'Simulate passport upload'
                : 'Simulate selfie'),
          ),
      ],
      const SizedBox(height: 16),
      if (_kycStep == 4)
        FilledButton(
          onPressed: (_passport && _selfie)
              ? () => widget.onUnlocked(_profile.name)
              : null,
          child: const Text('Verify and unlock wallet'),
        )
      else if (_kycStep == 1 || ready)
        FilledButton(
          onPressed: () => setState(() => _kycStep++),
          child: const Text('Continue'),
        ),
      if (_kycStep > 1)
        TextButton(
          onPressed: () => setState(() => _kycStep--),
          child: const Text('Back'),
        ),
    ];
  }
}
