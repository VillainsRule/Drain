import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function cartesiaBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://api.cartesia.ai/voices/clone', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'cartesia-version': '2025-04-16',
            'content-type': 'multipart/form-data'
        }
    });

    if (req.status === 401) return [1, 'invalid key'];
    if (req.status === 402) return [0, 'free key'];
    if (req.status === 400) return [0, 'paid key'];

    console.log('[balancer -> cartesia.ai]: unknown response', req.status, await req.text());
    return [2, 'unknown res'];
}