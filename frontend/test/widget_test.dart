import 'package:flutter_test/flutter_test.dart';
import 'package:digital_permit_request_system/main.dart';

void main() {
  testWidgets('login screen displays system title', (tester) async {
    await tester.pumpWidget(const PermitApp());
    expect(find.text('Digital Permit Request System'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
  });
}
