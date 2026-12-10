// Cloudflare Pages (si algún día se usa Pages en vez de Workers): misma lógica que worker/dolar.js.
import { responderDolar } from '../../worker/dolar.js';

export const onRequestGet = ({ env, waitUntil }) => responderDolar(env, waitUntil);
