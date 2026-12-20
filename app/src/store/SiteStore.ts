import { makeAutoObservable } from 'mobx';

import api, { errorFrom } from '@/lib/eden';

import type { PublicSite } from '@/types';

const SORTABLE_KEYWORDS = ['paid', 'premium', 'prod', 'trial', 'tier', 'free', '$', 'valid', 'empty', 'credits'];

class SiteStore {
    siteList: string[] = [];
    site: PublicSite | null = null;
    loading: boolean = false;

    constructor() {
        makeAutoObservable(this);
    }

    async getList() {
        const res = await api.v1.sites.list.get();
        if (res.data) this.siteList = res.data.sites || [];
        else alert(errorFrom(res));
    }

    async select(domain: string, dontNullify = false) {
        if (!dontNullify) this.site = null;

        if (domain) {
            if (!dontNullify) this.loading = true;

            const res = await api.v1.sites.info.post({ domain });
            if (res.data) {
                const firstKey = res.data.keys[Object.keys(res.data.keys)[0]] ?? '';

                this.site = {
                    ...res.data,
                    supportsBalancer: !!res.data.supportsBalancer,
                    totalBalance: Object.values(res.data.keys).reduce((sum, val) => {
                        if (val && val[1].startsWith('$')) {
                            const num = parseFloat(val[1].slice(1));
                            return sum + ((isNaN(num) || num < 0) ? 0 : num);
                        }

                        return sum;
                    }, 0),
                    sortable: (firstKey && SORTABLE_KEYWORDS.some(k => firstKey[1].toLowerCase().includes(k))) || false
                };

                this.loading = false;
            } else {
                const error = errorFrom(res);
                if (error === 'no permission') {
                    this.loading = false;
                    this.site = null;
                    this.getList();
                } else alert(error);
            }
        }
    }

    refreshCurrent(dontNullify = true) {
        if (this.site) this.select(this.site.id, dontNullify);
    }
}

const siteStore = new SiteStore();
export default siteStore;