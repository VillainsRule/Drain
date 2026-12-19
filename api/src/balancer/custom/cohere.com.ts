import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function cohereBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.cohere.com/v2/rerank', {
        headers: { Authorization: `Bearer ${token}` }
    });

    if (req.status === 401) return [1, 'invalid key'];
    if (req.status === 405 && req.headers.get('x-trial-endpoint-call-remaining')) return [0, 'trial key'];
    if (req.status === 405 && !req.headers.get('x-trial-endpoint-call-remaining')) return [0, 'paid key'];
    if (req.status === 429) return [2, 'ratelimited'];

    console.log('[balancer -> cohere.com]: unknown response', req.status, req.headers, await req.text());
    return [2, 'unknown res'];
}