/* 문제은행을 화면 없이 불러온다. 검사들이 함께 쓴다. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..', '보스전', '문제은행'), ctx = { console, Math };
ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['core', 'algebra', 'statistics', 'calculus']) vm.runInContext(fs.readFileSync(path.join(DIR, f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
module.exports = ctx.JPBank;
