import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Route, Switch, useLocation } from 'wouter'
import { observer } from 'mobx-react-lite'

import authStore from './store/AuthStore.ts'

import Auth from './components/Auth.tsx'

import Hub from './components/Hub'

import MobileBar from './components/navi/MobileBar'
import NavBox from './components/navi/NavBox'
import SideBar from './components/navi/SideBar'
import TopBar from './components/navi/TopBar'

import Audit from './components/admin/Audit'
import AdminConfig from './components/admin/Config'
import Users from './components/admin/Users'

import Discovery from './components/discovery/Discovery'
import Requests from './components/discovery/Requests'

import Site from './components/site/Site.tsx'

import APIKeys from './components/user/APIKeys'
import Invites from './components/user/Invites'

import { TooltipProvider } from '@/components/ui/tooltip'

import { ShaddProvider } from './lib/shadd'

import './index.css'

function Container({ element: Element }: { element: React.ComponentType<any> }) {
    const [pathname, navigate] = useLocation();

    useEffect(() => {
        if (!pathname.includes('auth') && !authStore.id) navigate('/auth');
    }, [authStore.id]);

    const [isNavboxOpen, setIsNavboxOpen] = useState(false);

    useEffect(() => {
        setIsNavboxOpen(false);
    }, [pathname]);

    useEffect(() => {
        const listener = () => (window.innerWidth >= 768 && setIsNavboxOpen(false));

        window.addEventListener('resize', listener);

        return () => {
            window.removeEventListener('resize', listener);
        };
    }, []);

    return (
        <TooltipProvider>
            <div className='flex h-screen w-screen'>
                <SideBar />

                <div className='flex flex-col w-full md:pr-8 h-screen'>
                    <TopBar />
                    <div className='flex-1 flex flex-col items-center overflow-auto drain-scrollbar'>{isNavboxOpen ? <NavBox /> : <Element />}</div>
                    <MobileBar setIsNavboxOpen={setIsNavboxOpen} />
                </div>
            </div>
        </TooltipProvider>
    )
}

const App = observer(function App() {
    return authStore.hasInit ? <Switch>
        <Route path='/auth'><Auth /></Route>

        <Route path='/'><Container element={Hub} /></Route>

        <Route path='/domain/*?'><Container element={Site} /></Route>

        <Route path='/discovery'><Container element={Discovery} /></Route>
        <Route path='/discovery/requests'><Container element={Requests} /></Route>

        <Route path='/user/apiKeys'><Container element={APIKeys} /></Route>
        <Route path='/user/invites'><Container element={Invites} /></Route>

        <Route path='/admin/audit'><Container element={Audit} /></Route>
        <Route path='/admin/config'><Container element={AdminConfig} /></Route>
        <Route path='/admin/users'><Container element={Users} /></Route>

        <Route>
            <div className='flex flex-col justify-center items-center gap-2 h-screen w-screen'>
                <h1 className='text-4xl font-extrabold tracking-tight text-primary drop-shadow-sm'>drain</h1>
                <h2>404 not found</h2>
            </div>
        </Route>
    </Switch> : <div className='flex flex-col justify-center items-center gap-2 h-screen w-screen'>
        <h1 className='text-4xl font-extrabold tracking-tight text-primary drop-shadow-sm'>drain</h1>
        <h2>is loading...</h2>
    </div>
});

createRoot(document.getElementById('root')!).render(<><App /><ShaddProvider /></>);