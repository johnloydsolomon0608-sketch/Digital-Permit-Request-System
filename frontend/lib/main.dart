import 'dart:convert';
import 'package:material_ui/material_ui.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

const apiBase = String.fromEnvironment('API_BASE', defaultValue: 'http://localhost:3000');

void main() => runApp(const PermitApp());

class PermitApp extends StatelessWidget {
  const PermitApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Digital Permit Request System',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF173B66)), useMaterial3: true),
    home: const LoginPage(),
  );
}

class ApiException implements Exception {
  final int? status;
  final String message;
  ApiException(this.status, this.message);
  @override
  String toString() => message;
}

Map<String, dynamic> parseResponse(http.Response r) {
  dynamic decoded;
  try {
    decoded = jsonDecode(r.body);
  } catch (_) {
    throw ApiException(r.statusCode, 'Server returned an unexpected response.');
  }
  if (decoded is! Map<String, dynamic>) {
    throw ApiException(r.statusCode, 'Server returned an unexpected response.');
  }
  if (r.statusCode >= 400) {
    throw ApiException(r.statusCode, (decoded['error'] ?? 'Request failed').toString());
  }
  return decoded;
}

String messageFor(Object e) {
  if (e is ApiException) {
    if (e.status == null) return e.message;
    if (e.status == 401) return 'Session expired or unauthorized. Please sign in again.';
    if (e.status == 403) return 'You are not authorized to perform this action.';
    if (e.status == 404) return 'Not found.';
    if (e.status == 409) return 'This action is not allowed for the current permit state.';
    if ((e.status ?? 0) >= 500) return 'Server error. Please try again.';
    return e.message;
  }
  return e.toString();
}

class Api {
  static String? token;
  static Map<String,dynamic>? user;
  static Map<String,String> get headers => {'Content-Type':'application/json', if(token!=null) 'Authorization':'Bearer $token'};
  static Future<Map<String, dynamic>> post(String path, Map<String, dynamic> body) async {
    try {
      final r = await http.post(Uri.parse('$apiBase$path'), headers: headers, body: jsonEncode(body));
      return parseResponse(r);
    } catch (e) {
      if (e is ApiException) throw e;
      throw ApiException(null, 'Network error: unable to reach the API.');
    }
  }
  static Future<Map<String, dynamic>> get(String path) async {
    try {
      final r = await http.get(Uri.parse('$apiBase$path'), headers: headers);
      return parseResponse(r);
    } catch (e) {
      if (e is ApiException) throw e;
      throw ApiException(null, 'Network error: unable to reach the API.');
    }
  }
  static Future<Map<String, dynamic>> patch(String path, Map<String, dynamic> body) async {
    try {
      final r = await http.patch(Uri.parse('$apiBase$path'), headers: headers, body: jsonEncode(body));
      return parseResponse(r);
    } catch (e) {
      if (e is ApiException) throw e;
      throw ApiException(null, 'Network error: unable to reach the API.');
    }
  }
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState()=>_LoginPageState();
}
class _LoginPageState extends State<LoginPage> {
  final email=TextEditingController(text:'student@permit.local');
  final password=TextEditingController(text:'ChangeMe_Student123!');
  bool busy=false, obscure=true;
  String? error;
  Future<void> login() async {
    setState(() { busy=true; error=null; });
    try {
      final data=await Api.post('/api/auth/login',{'email':email.text.trim(),'password':password.text});
      Api.token=data['token']; Api.user=Map<String,dynamic>.from(data['user']);
      final prefs=await SharedPreferences.getInstance();
      await prefs.setString('token',Api.token!);
      if(mounted) Navigator.pushReplacement(context,MaterialPageRoute(builder:(_)=>const DashboardPage()));
    } catch(e) { if(mounted) setState(()=>error=e is ApiException ? e.message : messageFor(e)); }
    finally { if(mounted) setState(()=>busy=false); }
  }
  @override
  Widget build(BuildContext context)=>Scaffold(
    body: Center(child:ConstrainedBox(constraints:const BoxConstraints(maxWidth:440),child:Card(
      margin:const EdgeInsets.all(24),child:Padding(padding:const EdgeInsets.all(28),child:Column(
        mainAxisSize:MainAxisSize.min,crossAxisAlignment:CrossAxisAlignment.stretch,children:[
          const Icon(Icons.assignment_turned_in_outlined,size:54,color:Color(0xFF173B66)),
          const SizedBox(height:12),
          const Text('Digital Permit Request System',textAlign:TextAlign.center,style:TextStyle(fontSize:23,fontWeight:FontWeight.bold)),
          const SizedBox(height:6),
          const Text('Sign in to continue',textAlign:TextAlign.center),
          const SizedBox(height:24),
          TextField(controller:email,decoration:const InputDecoration(labelText:'Email',prefixIcon:Icon(Icons.email_outlined),border:OutlineInputBorder())),
          const SizedBox(height:14),
         TextField(controller:password,obscureText:obscure,decoration:InputDecoration(labelText:'Password',prefixIcon:const Icon(Icons.lock_outline),suffixIcon:IconButton(icon:Icon(obscure?Icons.visibility:Icons.visibility_off),onPressed:()=>setState(()=>obscure=!obscure)),border:const OutlineInputBorder()),onSubmitted:(_)=>login()),
          if(error!=null) Padding(padding:const EdgeInsets.only(top:12),child:Text(error!,style:const TextStyle(color:Colors.red))),
          const SizedBox(height:20),
          FilledButton(onPressed:busy?null:login,child:Padding(padding:const EdgeInsets.all(12),child:Text(busy?'Signing in...':'Sign in'))),
          const SizedBox(height:12),
          const Text('Local demonstration only. Use controlled sample data.',textAlign:TextAlign.center,style:TextStyle(fontSize:12,color:Colors.grey)),
          ]))))));
}

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});
  @override
  State<DashboardPage> createState()=>_DashboardPageState();
}
class _DashboardPageState extends State<DashboardPage> {
  List<dynamic> permits=[]; bool loading=true; String? error;
  String get role=>Api.user?['role']?.toString()??'requester';
  Future<void> load() async {
    setState(() { loading=true; error=null; });
    try { final data=await Api.get('/api/permits'); permits=data['items'] as List<dynamic>; }
    catch(e){error=messageFor(e);}
    finally {if(mounted)setState(()=>loading=false);}
  }
  @override void initState(){super.initState();load();}
  Future<void> logout() async {
    final p=await SharedPreferences.getInstance(); await p.remove('token');
    Api.token=null; Api.user=null;
    if(mounted)Navigator.pushReplacement(context,MaterialPageRoute(builder:(_)=>const LoginPage()));
  }
  Future<void> action(int id,String path,Map<String, dynamic> body) async {
    try {await Api.post('/api/permits/$id/$path',body); await load();}
    catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text(messageFor(e))));}
  }
  Future<void> setUseStatus(int id, String status) async {
    try {
      await Api.patch('/api/permits/$id/use-status',{'status':status});
      await load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(messageFor(e))));
      }
    }
  }
  @override
  Widget build(BuildContext context)=>Scaffold(
    appBar:AppBar(title:const Text('Digital Permit Request System'),actions:[
      IconButton(onPressed:load,icon:const Icon(Icons.refresh)),
      IconButton(onPressed:logout,icon:const Icon(Icons.logout))
    ]),
    floatingActionButton:role=='requester'?FloatingActionButton.extended(onPressed:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>const NewPermitPage())).then((_)=>load()),icon:const Icon(Icons.add),label:const Text('New Request')):null,
    body:RefreshIndicator(onRefresh:load,child:ListView(padding:const EdgeInsets.all(20),children:[
      Text('Welcome, ${Api.user?['name']??'User'}',style:Theme.of(context).textTheme.headlineSmall),
      Text('Role: $role',style:const TextStyle(color:Colors.grey)),
      const SizedBox(height:18),
      Wrap(spacing:12,runSpacing:12,children:[
        _metric('Total requests',permits.length.toString(),Icons.folder_outlined),
        _metric('Pending review',permits.where((p)=>p['status']=='Submitted').length.toString(),Icons.pending_actions),
        _metric('Issued',permits.where((p)=>p['status']=='Issued').length.toString(),Icons.verified_outlined),
      ]),
      const SizedBox(height:20),
      const Text('Permit requests',style:TextStyle(fontSize:20,fontWeight:FontWeight.bold)),
      if(loading) const Padding(padding:EdgeInsets.all(24),child:Center(child:CircularProgressIndicator())),
      if(error!=null) Text(error!,style:const TextStyle(color:Colors.red)),
      if(!loading && permits.isEmpty) const Card(child:Padding(padding:EdgeInsets.all(24),child:Text('No permit requests yet.'))),
      ...permits.map((p)=>_permitCard(p)),
    ])),
  );
  Widget _metric(String label,String value,IconData icon)=>SizedBox(width:170,child:Card(child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Icon(icon),Text(value,style:const TextStyle(fontSize:26,fontWeight:FontWeight.bold)),Text(label)]))));
  Widget _permitCard(Map<String, dynamic> p) {
    final id=p['id'] as int; final status=p['status']?.toString()??'';
    return Card(margin:const EdgeInsets.only(bottom:12),child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[
      Row(children:[Expanded(child:Text('${p['reference_no']} · ${p['permit_type']}',style:const TextStyle(fontWeight:FontWeight.bold,fontSize:16))),Chip(label:Text(status))]),
      Text(p['purpose']??''),Text('Location: ${p['location']}'),
      Text('Validity: ${p['start_date']} to ${p['end_date']}'),
      Text('Use status: ${p['use_status']}'),
      if(role=='requester' && status=='Revision Required')
        FilledButton.tonal(onPressed:()=>_resubmit(id,p),child:const Text('Resubmit revised request')),
      if((role=='reviewer'||role=='admin')&&status=='Submitted') Wrap(spacing:8,children:[
        TextButton(onPressed:()=>action(id,'review',{'decision':'approve_for_officer','notes':'Requirements checked.'}),child:const Text('Clear for approval')),
        TextButton(onPressed:()=>_reviewRevision(id),child:const Text('Request revision')),
        TextButton(onPressed:()=>action(id,'review',{'decision':'reject','notes':'Does not meet requirements.'}),child:const Text('Reject')),
      ]),
      if((role=='approver'||role=='admin')&&status=='Under Approval') FilledButton.tonal(onPressed:()=>action(id,'issue',{}),child:const Text('Issue permit')),
      if((role=='inspector'||role=='admin')&&status=='Issued') DropdownButton<String>(value:p['use_status'],items:['Not Yet Used','In Use','Completed','Suspended'].map((s)=>DropdownMenuItem(value:s,child:Text(s))).toList(),onChanged:(s){if(s!=null)setUseStatus(id,s);}),
    ])));
  }
  Future<void> _resubmit(int id, Map<String, dynamic> permit) async {
    final purpose=TextEditingController(text:permit['purpose']?.toString()??'');
    final location=TextEditingController(text:permit['location']?.toString()??'');
    final values=await showDialog<List<String>>(context:context,builder:(ctx)=>AlertDialog(
      title:const Text('Update requested details'),
      content:Column(mainAxisSize:MainAxisSize.min,children:[
        TextField(controller:purpose,decoration:const InputDecoration(labelText:'Updated purpose')),
        TextField(controller:location,decoration:const InputDecoration(labelText:'Updated location')),
      ]),
      actions:[
        TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Cancel')),
        FilledButton(onPressed:()=>Navigator.pop(ctx,[purpose.text,location.text]),child:const Text('Resubmit')),
      ],
    ));
    if(values!=null) {
      try { await Api.patch('/api/permits/$id/resubmit',{'purpose':values[0],'location':values[1]}); await load(); }
      catch(e) { if(mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text(messageFor(e)))); }
    }
  }
  Future<void> _reviewRevision(int id) async {
    final c=TextEditingController();
    final notes=await showDialog<String>(context:context,builder:(ctx)=>AlertDialog(title:const Text('Revision required'),content:TextField(controller:c,decoration:const InputDecoration(labelText:'Explain required changes')),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Cancel')),FilledButton(onPressed:()=>Navigator.pop(ctx,c.text),child:const Text('Submit'))]));
    if(notes!=null&&notes.trim().isNotEmpty)action(id,'review',{'decision':'revision_required','notes':notes.trim()});
  }
}

class NewPermitPage extends StatefulWidget {
  const NewPermitPage({super.key});
  @override State<NewPermitPage> createState()=>_NewPermitPageState();
}
class _NewPermitPageState extends State<NewPermitPage> {
  final type=TextEditingController(),purpose=TextEditingController(),location=TextEditingController();
  DateTime start=DateTime.now().add(const Duration(days:1)),end=DateTime.now().add(const Duration(days:31));
  bool busy=false;
  String date(DateTime d)=>'${d.year.toString().padLeft(4,'0')}-${d.month.toString().padLeft(2,'0')}-${d.day.toString().padLeft(2,'0')}';
  Future<void> choose(bool isStart) async {
    final selected=await showDatePicker(context:context,firstDate:DateTime.now(),initialDate:isStart?start:end,lastDate:DateTime.now().add(const Duration(days:730)));
    if(selected!=null)setState(()=>isStart?start=selected:end=selected);
  }
  Future<void> submit() async {
    if(type.text.trim().isEmpty||purpose.text.trim().isEmpty||location.text.trim().isEmpty) {
      if(mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content:Text('Please complete all fields.')));
      return;
    }
    setState(()=>busy=true);
    try {
      await Api.post('/api/permits',{'permitType':type.text,'purpose':purpose.text,'location':location.text,'startDate':date(start),'endDate':date(end),'requirements':[]});
      if(mounted){ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content:Text('Permit request submitted.')));Navigator.pop(context);}
    }catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text(messageFor(e))));}
    finally{if(mounted)setState(()=>busy=false);}
  }
  @override Widget build(BuildContext context)=>Scaffold(appBar:AppBar(title:const Text('New permit request')),body:ListView(padding:const EdgeInsets.all(20),children:[
    TextField(controller:type,decoration:const InputDecoration(labelText:'Permit type',border:OutlineInputBorder())),
    const SizedBox(height:12),TextField(controller:purpose,maxLines:3,decoration:const InputDecoration(labelText:'Purpose',border:OutlineInputBorder())),
    const SizedBox(height:12),TextField(controller:location,decoration:const InputDecoration(labelText:'Location',border:OutlineInputBorder())),
    const SizedBox(height:16),ListTile(title:const Text('Start date'),subtitle:Text(date(start)),trailing:IconButton(onPressed:()=>choose(true),icon:const Icon(Icons.calendar_month))),
    ListTile(title:const Text('End date'),subtitle:Text(date(end)),trailing:IconButton(onPressed:()=>choose(false),icon:const Icon(Icons.calendar_month))),
    const SizedBox(height:20),FilledButton(onPressed:busy?null:submit,child:Text(busy?'Submitting...':'Submit request'))
  ]));
}
