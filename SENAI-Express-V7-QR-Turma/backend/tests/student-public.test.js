const test=require('node:test');
const assert=require('node:assert/strict');
const {allowed}=require('../src/student-policy');

test('rotas de aluno e integridade do banco visíveis',()=>{
 for(const [method,path] of [
  ['GET','/api/health'], ['GET','/api/products'], ['GET','/api/categories'],
  ['GET','/api/rewards'],['GET','/api/orders/mine'],['POST','/api/orders'],
  ['POST','/api/auth/register'],['POST','/api/auth/login'],
  ['GET','/api/pickup/order/3/qr'],['POST','/api/rewards/7/redeem'],
  ['PUT','/api/settings/user']]) assert.equal(allowed(method,path),true,method+' '+path);
});
test('todas as rotas administrativas e arquivos confidenciais ficam bloqueados',()=>{
 for(const [method,path] of [
  ['GET','/api/admin/users'],['POST','/api/admin/products'],
  ['PATCH','/api/admin/orders/1/status'],['GET','/api/admin/report.csv'],
  ['GET','/api/presentation/qr.svg'],['GET','/api/uploads/avatar'],
  ['POST','/api/uploads/avatar'],['GET','/.env'],['GET','/painel/'],
  ['GET','/api/not-a-route'],['DELETE','/api/orders']]) assert.equal(allowed(method,path),false,method+' '+path);
});
test('rejeita tentativas com caminhos manipulados',()=>{
 for(const x of ['/api/admin/../products','/api/ADMIN/users','/api/products/../../admin/users','/api/auth/register/admin','/api/orders/1/status','/api/products%2F..%2Fadmin'])
   assert.equal(allowed('GET',x),false,x);
});
