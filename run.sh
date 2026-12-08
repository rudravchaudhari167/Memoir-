#!/bin/bash
# ========================================================
# TimeCapsule — Run Script
# Builds if needed and launches TimeCapsule Java API + React Web UI
# ========================================================

set -e

# Detect Java runtime
if [ -n "$JAVA_HOME" ] && [ -x "$JAVA_HOME/bin/java" ]; then
    JAVA="$JAVA_HOME/bin/java"
elif [ -x "/Library/Java/JavaVirtualMachines/jdk-26.jdk/Contents/Home/bin/java" ]; then
    JAVA="/Library/Java/JavaVirtualMachines/jdk-26.jdk/Contents/Home/bin/java"
elif command -v java >/dev/null 2>&1; then
    JAVA="java"
else
    echo "ERROR: Java runtime (java) not found."
    echo "Please set JAVA_HOME or ensure JDK 17+ is installed."
    exit 1
fi

# Build if backend or frontend bundle is missing
if [ ! -d "bin/com/timecapsule" ] || [ ! -f "frontend/dist/index.html" ]; then
    echo "First-time setup: Building TimeCapsule backend & React frontend..."
    ./build.sh
fi

echo "Launching TimeCapsule Server & React Web App..."
$JAVA -cp bin com.timecapsule.Main "$@"
