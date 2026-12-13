import 'package:flutter_test/flutter_test.dart';
import 'package:digital_permit_request_system/main.dart';

void main() {
  test('messageFor maps API exceptions to user-facing messages', () {
    expect(messageFor(ApiException(401, 'unauthorized')), 'Session expired or unauthorized. Please sign in again.');
    expect(messageFor(ApiException(403, 'forbidden')), 'You are not authorized to perform this action.');
    expect(messageFor(ApiException(404, 'missing')), 'Not found.');
    expect(messageFor(ApiException(409, 'conflict')), 'This action is not allowed for the current permit state.');
    expect(messageFor(ApiException(500, 'boom')), 'Server error. Please try again.');
    expect(messageFor(ApiException(null, 'Network error: unable to reach the API.')), 'Network error: unable to reach the API.');
    expect(messageFor(ApiException(400, 'Complete all fields.')), 'Complete all fields.');
  });
}
