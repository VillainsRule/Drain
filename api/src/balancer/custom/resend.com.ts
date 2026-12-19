import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

const packageVersion = (await (await fetch('https://registry.npmjs.org/resend')).json() as any)['dist-tags'].latest;

export default async function resendBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.resend.com/domains', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'User-Agent': `resend-node:${packageVersion}`
        }
    });

    const res = await req.json() as any;
    if (res.message === 'API key is invalid') return [1, 'invalid key'];
    else if (res.message === 'This API key is suspended') return [1, 'suspended key'];
    // you don't know what domains the user has, so unfortunately the key is invalid
    else if (res.message === 'This API key is restricted to only send emails') return [1, 'restricted key'];

    return [0, `${res.data.filter((e: any) => e.status === 'verified').map((e: any) => e.name).join(', ') || 'no domains'}`];
}