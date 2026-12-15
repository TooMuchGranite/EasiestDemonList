export default {
    props: { text: { type: String, default: '' } },
    template: `
        <section class="level-description" v-if="text && text.trim()">
            <div class="type-title-sm">Description</div>
            <p class="type-body">{{ text }}</p>
        </section>
    `,
};
