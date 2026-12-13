require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('replace-this')) {
  console.error('Set a private JWT_SECRET in backend/.env before starting the API.');
  process.exit(1);
}
const app=require('./app');
const {startAutomation}=require('./automation');
const port=Number(process.env.PORT||3000);
const server=app.listen(port,()=> {
  console.log(`Digital Permit API listening at http://localhost:${port}`);
  startAutomation();
});
process.on('SIGINT',()=>server.close(()=>process.exit(0)));
