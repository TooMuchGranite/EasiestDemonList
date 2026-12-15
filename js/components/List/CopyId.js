import { copyText } from '../../util.js';

export default {
    props: { value: { type: [String, Number], required: true } },
    data: () => ({ message: '', timer: null }),
    template: `
        <button type="button" class="copy-id type-body" :title="'Copy ID (' + value + ')'" @click="copy">
            <span aria-live="polite">{{ message || value }}</span>
        </button>
    `,
    methods: {
        async copy() {
            const ok = await copyText(this.value);
            this.message = ok ? 'Copied!' : "Couldn't copy";
            clearTimeout(this.timer);
            this.timer = setTimeout(() => (this.message = ''), 1000);
        },
    },
    beforeUnmount() {
        clearTimeout(this.timer);
    },
};
