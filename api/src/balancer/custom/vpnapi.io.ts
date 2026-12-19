import fetchWithProxy from '../getProxy';

import type { BalancerResult } from '../types';

export default async function vpnApiBalancer(token: string, useProxy: boolean): Promise<BalancerResult> {
    const req = await (useProxy ? fetchWithProxy : fetch)('https://vpnapi.io/api/8.8.8.8?key=' + token);

    if (req.status === 403) return [1, 'invalid key'];
    return [0, 'valid key'];
}