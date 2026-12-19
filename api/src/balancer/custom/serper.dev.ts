import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function serperBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://google.serper.dev/search', {
        method: 'POST',
        headers: { 'x-api-key': token }
    });

    const res = await req.json() as any;
    if (res.message === 'Not enough credits') return [0, 'no credits'];
    else if (res.message === 'Missing query parameter') return [0, 'yes credits'];
    else if (res.message === 'Unauthorized. Sign up for a free account.' || res.message === 'Unauthorized.') return [1, 'invalid key'];

    console.log('[balancer -> serper.dev]: unknown response', req.status, res);
    return [2, 'unknown res'];
}