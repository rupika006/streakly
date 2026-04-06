const dns = require('dns');
const fs = require('fs');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const host = 'streakly.znlcx40.mongodb.net';

dns.resolveSrv('_mongodb._tcp.' + host, (err, addresses) => {
  if (err) {
    fs.writeFileSync('uri.txt', 'SRV Error: ' + err.message);
    return;
  }
  
  const nodes = addresses.map(a => `${a.name}:${a.port}`).join(',');
  
  dns.resolveTxt(host, (errTxt, txtRecords) => {
    let authOptions = '';
    if (!errTxt && txtRecords && txtRecords.length > 0) {
      authOptions = '&' + txtRecords.map(r => r.join('')).join('&');
    }
    const finalUri = `mongodb://kacyykacy_db_user:lsHdmhn6MDrV97Xm@${nodes}/streakly?ssl=true&replicaSet=atlas-8duc31-shard-0&authSource=admin&retryWrites=true&w=majority${authOptions}`;
    fs.writeFileSync('uri.txt', finalUri);
  });
});
