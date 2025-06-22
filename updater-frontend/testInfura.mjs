import { create } from 'ipfs-http-client';

const projectId = '1d3b62335bd04e62b3bd1787c910694f';
const projectSecret = 'QkI9hx4jg1zma/U9S4BW9yL6wJtrPoINYLCwpacpEsbpfjF9UlhWew';

// Encode credentials
const auth =
  'Basic ' + Buffer.from(`${projectId}:${projectSecret}`).toString('base64');

const ipfs = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: auth,
  },
});

async function testUpload() {
  try {
    const result = await ipfs.add('Hello, Infura IPFS! 🚀');
    console.log('✅ Uploaded!');
    console.log('🧾 CID:', result.cid.toString());
    console.log('🔗 View:', `https://ipfs.io/ipfs/${result.cid}`);
  } catch (err) {
    console.error('❌ Error:', err.message || err);
  }
}

testUpload();

