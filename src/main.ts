import './style.css';
import { defaultRuleset, generate, parseRuleset, verificationCode } from './gift-card';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const rules = $<HTMLTextAreaElement>('rules');
rules.value = JSON.stringify(defaultRuleset, null, 2);

function show() {
  try {
    const code = generate(parseRuleset(rules.value));
    $('card').textContent = code;
    $('verif').textContent = `Verification: ${verificationCode(code)}`;
    $('error').textContent = '';
  } catch (e) {
    $('error').textContent = (e as Error).message;
  }
}

$('new').addEventListener('click', show);
$('copy').addEventListener('click', () => void navigator.clipboard.writeText($('card').textContent ?? ''));
show();
