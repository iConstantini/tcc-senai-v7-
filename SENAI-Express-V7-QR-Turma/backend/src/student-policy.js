'use strict';
// Métodos e rotas explicitamente permitidos: NENHUMA rota administrativa.
const allow = [
  ['GET', /^\/api\/(health|categories|products|slots|announcements|rewards|help)$/],
  ['GET', /^\/api\/products\/\d+\/reviews$/],
  ['GET', /^\/api\/(profile|notifications|orders\/mine|points|favorites|support|settings\/user|loyalty|preferences)$/],
  ['GET', /^\/api\/pickup\/(order|reward)\/\d+\/qr$/],
  ['POST', /^\/api\/auth\/(register|login)$/],
  ['POST', /^\/api\/orders$/],
  ['POST', /^\/api\/orders\/\d+\/cancel$/],
  ['POST', /^\/api\/favorites\/\d+$/],
  ['DELETE', /^\/api\/favorites\/\d+$/],
  ['POST', /^\/api\/coupons\/validate$/],
  ['POST', /^\/api\/rewards\/\d+\/redeem$/],
  ['POST', /^\/api\/support$/],
  ['PATCH', /^\/api\/profile$/],
  ['PATCH', /^\/api\/notifications\/\d+\/read$/],
  ['PUT', /^\/api\/settings\/user$/],
  ['PUT', /^\/api\/preferences$/],
  ['PUT', /^\/api\/products\/\d+\/reviews$/]
];
const allowed = (method, pathname) => allow.some(([m,re])=>m===method && re.test(pathname));

module.exports={allowed};
