import "@fontsource-variable/inter";
import "@fontsource-variable/source-code-pro";
import "kallisto";
import "kallisto/kallisto.css";
import "kallisto/kallisto.ichor.css";
import "kallisto/kallisto.extras.css";
import { defineIcons, registerLucideIcons } from "kallisto/icon";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Inbox, Info, Send, Sparkle, Star } from "lucide-static";
import "kallisto/code/languages/bash";
import "./playground.ts";
import { siGithub, siGitlab } from "simple-icons";

registerLucideIcons({ Inbox, Send, Sparkle, Info, Star, ArrowRight, ArrowLeft, ArrowUp, ArrowDown });
defineIcons({
    github: siGithub.svg,
    gitlab: siGitlab.svg,
});
