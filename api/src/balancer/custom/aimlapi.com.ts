import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function aimlBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.aimlapi.com/v2/billing', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (req.status === 401) return [1, 'invalid key'];

    const json = await req.json() as any;
    if (typeof json.current_balance === 'number') return [0, `$${json.current_balance.toFixed(2)}`];

    console.log('[balancer -> aimlapi.com]: unknown response', req.status, json);
    return [2, 'unknown res'];
}