#!/bin/sh
set -e

defaults write org.mozilla.firefox EnterprisePoliciesEnabled -bool true
defaults write org.mozilla.firefox DisableFormHistory -bool true
