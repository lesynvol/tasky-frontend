import { createPinia } from "pinia";
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./assets/main.css";

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.directive("click-outside", {
	mounted(el, binding) {
		el.__clickOutsideHandler__ = (event: MouseEvent) => {
			if (!el.contains(event.target as Node)) {
				binding.value();
			}
		};
		document.addEventListener("click", el.__clickOutsideHandler__);
	},
	unmounted(el) {
		document.removeEventListener("click", el.__clickOutsideHandler__);
	},
});

app.mount("#app");
