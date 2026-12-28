const {chromium}=require('playwright');
exports.launch=()=>chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
