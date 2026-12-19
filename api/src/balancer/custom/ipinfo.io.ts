import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function ipinfoBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://ipinfo.io/8.8.8.8', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (req.status === 403) return [1, 'invalid key'];

    const res = await req.json() as any;

    if (res.asn) return [0, 'paid key'];
    return [0, 'free key'];
}