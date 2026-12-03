<script setup lang="ts">
defineProps<{ headers: string[] }>();
</script>

<template>
    <div class="table-scroll">
        <table>
            <thead>
                <tr><th v-for="(header, index) in headers" :key="index" v-html="header" /></tr>
            </thead>
            <tbody>
                <slot />
            </tbody>
        </table>
    </div>
</template>
