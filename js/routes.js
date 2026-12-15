import Home from './pages/Home.js';
import List from './pages/List.js';
import Roulette from './pages/Roulette.js';
import ListPacks from './pages/ListPacks.js';

export default [
    { path: '/', component: Home },
    { path: '/list', component: List },
    { path: '/roulette', component: Roulette },
    { path: '/packs', component: ListPacks },
    { path: '/listpacks', component: ListPacks },
    { path: '/:pathMatch(.*)*', component: List },
];