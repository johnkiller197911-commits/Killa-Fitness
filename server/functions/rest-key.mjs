import {keys,reply} from '../lib/rest.mjs';
export default async () => reply({publicKey:(await keys()).publicKey});
