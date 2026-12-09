import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

// Route params arrive as strings; pages want numbers.
const toNumber = (value: unknown) => Number(Array.isArray(value) ? value[0] : value)

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // "/" shows the current fiscal year, which HomeView reads from /api/meta.
    { path: '/', name: 'home', component: HomeView },
    {
      path: '/fy/:fy(\\d+)',
      name: 'fy',
      component: HomeView,
      props: (route: RouteLocationNormalized) => ({ fy: toNumber(route.params.fy) }),
    },
    {
      path: '/fy/:fy(\\d+)/departments',
      name: 'departments',
      // Lazy-loaded: this page's code downloads only when someone opens it.
      component: () => import('@/views/DepartmentsView.vue'),
      props: (route: RouteLocationNormalized) => ({ fy: toNumber(route.params.fy) }),
    },
    {
      path: '/fy/:fy(\\d+)/departments/:slug',
      name: 'department',
      component: () => import('@/views/DepartmentView.vue'),
      props: (route: RouteLocationNormalized) => ({
        fy: toNumber(route.params.fy),
        slug: String(route.params.slug),
      }),
    },
    {
      path: '/bills/:congress(\\d+)/:type([a-z]+)/:number(\\d+)',
      name: 'bill',
      component: () => import('@/views/BillView.vue'),
      props: (route: RouteLocationNormalized) => ({
        congress: toNumber(route.params.congress),
        type: String(route.params.type),
        number: toNumber(route.params.number),
      }),
    },
    { path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
