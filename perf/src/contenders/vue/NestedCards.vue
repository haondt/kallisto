<script setup lang="ts">
import type { CardContent } from "../../scenarios/cards";
import CardItem from "./CardItem.vue";

withDefaults(defineProps<{ contents: CardContent[]; index?: number }>(), { index: 0 });
</script>

<template>
    <CardItem :content="contents[index]!">
        <NestedCards v-if="index + 1 < contents.length" :contents="contents" :index="index + 1" />
    </CardItem>
</template>
