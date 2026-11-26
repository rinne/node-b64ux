'use strict';

const assert = require('assert');

const b64ux = require('../b64ux.js');

const tv = [
	{ r: '', b: '' },
	{ r: 'f', b: 'Zg' },
	{ r: 'fo', b: 'Zm8' },
	{ r: 'foo', b: 'Zm9v' },
	{ r: 'foob', b: 'Zm9vYg' },
	{ r: 'fooba', b: 'Zm9vYmE' },
	{ r: 'foobar', b: 'Zm9vYmFy' },
	{ r: '1000€ ja häppää päälle!', b: 'MTAwMOKCrCBqYSBow6RwcMOkw6QgcMOkw6RsbGUh' },
	{ r: 'κόσμε', b: 'zrrhvbnPg868zrU' },
	{ r: 'ࠀ', b: '4KCA' },
	{ r: String.fromCharCode(0xffff), b: '77-_' }
];

function rs() {
	let r = '';
	let l = Math.floor(Math.random() * 100);
	while (r.length < l) {
		r += String.fromCharCode(Math.floor(Math.random() * 256));
	}
	return r;
}

function rus() {
	let r = '';
	let l = Math.floor(Math.random() * 100);
	while (r.length < l) {
		r += String.fromCharCode(Math.floor(Math.random() * 65536));
	}
	return r;
}

function rh() {
	let r = '';
	let l = Math.floor(Math.random() * 100) * 2;
	while (r.length < l) {
		r += Math.floor(Math.random() * 16).toString(16);
	}
	return r;
}

function ra() {
	let r = [];
	let l = Math.floor(Math.random() * 100);
	while (r.length < l) {
		r.push(Math.floor(Math.random() * 256));
	}
	return r;
}

function cmp(a, b) {
	if ((typeof(a) === 'string') && (typeof(b) === 'string')) {
		return a === b;
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		return a.join(',') === b.join(',');
	}
}

(async function() {
	try {
		for (let i = 0; i < 10000; i++) {
			let s = rs();
			assert(cmp(b64ux.decode(b64ux.encode(s)), s));
			let m = rus();
			assert(cmp(b64ux.decode(b64ux.encode(m)), m));
			let h = rh();
			assert(cmp(b64ux.decode(b64ux.encode(h, 'hex'), 'hex'), h));
			let a = ra();
			assert(cmp(b64ux.decode(b64ux.encode(a), 'array'), a));
		}
		for (let i = 0; i < tv.length; i++) {
			assert(cmp(b64ux.encode(tv[i].r), tv[i].b));
			assert(cmp(b64ux.decode(tv[i].b), tv[i].r));
		}
		// Byte input against Node's own base64 (URL alphabet, no padding).
		for (let i = 0; i < 1000; i++) {
			let a = ra();
			let b = Buffer.from(a).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
			assert.strictEqual(b64ux.encode(a), b);
			assert.strictEqual(b64ux.encode(Uint8Array.from(a)), b);
			assert.strictEqual(b64ux.encode(Int8Array.from(a)), b);
			assert.strictEqual(b64ux.encode(Buffer.from(a).toString('hex'), 'hex'), b);
		}
		// The two URL-safe characters.
		assert.strictEqual(b64ux.encode([ 0xfb, 0xff ]), '-_8');
		assert.deepStrictEqual(b64ux.decode('-_8', 'array'), [ 0xfb, 0xff ]);
		assert.strictEqual(b64ux.decode('-_8', 'hex'), 'fbff');
		// Typed array output.
		let u8 = b64ux.decode('-_8', 'uint8array');
		assert(u8 instanceof Uint8Array);
		assert.deepStrictEqual(Array.from(u8), [ 251, 255 ]);
		let i8 = b64ux.decode('-_8', 'int8array');
		assert(i8 instanceof Int8Array);
		assert.deepStrictEqual(Array.from(i8), [ -5, -1 ]);
		// Bad input.
		assert.throws(() => b64ux.decode('Zm9v!A'), /Bad b64u in index 4/);
		assert.throws(() => b64ux.decode('Zm=v'), /Bad b64u in index 2/);
		assert.throws(() => b64ux.decode('Zm9v', 'base64'), /Invalid format/);
		assert.throws(() => b64ux.decode('Zm9vY'), /Bad b64u length/);
		assert.throws(() => b64ux.decode('Z', 'hex'), /Bad b64u length/);
		assert.throws(() => b64ux.encode('abc', 'hex'), /Bad hexadecimal string/);
		assert.throws(() => b64ux.encode('zz', 'hex'), /Bad hexadecimal string/);
		assert.throws(() => b64ux.encode('foo', 'array'), /Format conflict/);
		assert.throws(() => b64ux.encode([ 1, 2 ], 'hex'), /Format conflict/);
		assert.throws(() => b64ux.encode([ 256 ]), /Invalid input/);
		assert.throws(() => b64ux.encode([ -129 ]), /Invalid input/);
		assert.throws(() => b64ux.encode([ 1.5 ]), /Invalid input/);
		assert.throws(() => b64ux.encode(123), /Invalid input/);
		assert.throws(() => b64ux.encode(null), /Invalid input/);
	} catch(e) {
		console.log(e);
		process.exit(1);
	}
	console.log('OK');
})();

