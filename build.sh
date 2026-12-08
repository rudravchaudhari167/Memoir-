#!/bin/bash
# ========================================================
# TimeCapsule — Build Script
# Builds the React frontend and compiles the Core Java backend
# ========================================================

set -e

# 1. Build React Frontend
if [ -d "frontend" ]; then
    if ! command -v npm >/dev/null 2>&1; then
        echo "ERROR: npm not found. Please install Node.js 18+ to build the React frontend."
        exit 1
    fi
    echo "Building React frontend..."
    if [ ! -d "frontend/node_modules" ]; then
        (cd frontend && npm install)
    fi
    (cd frontend && npm run build)
fi

# 2. Detect Java compiler
if [ -n "$JAVA_HOME" ] && [ -x "$JAVA_HOME/bin/javac" ]; then
    JAVAC="$JAVA_HOME/bin/javac"
    JAR="$JAVA_HOME/bin/jar"
elif [ -x "/Library/Java/JavaVirtualMachines/jdk-26.jdk/Contents/Home/bin/javac" ]; then
    JAVAC="/Library/Java/JavaVirtualMachines/jdk-26.jdk/Contents/Home/bin/javac"
    JAR="/Library/Java/JavaVirtualMachines/jdk-26.jdk/Contents/Home/bin/jar"
elif command -v javac >/dev/null 2>&1; then
    JAVAC="javac"
    JAR="jar"
else
    echo "ERROR: Java compiler (javac) not found."
    echo "Please set JAVA_HOME or ensure JDK 17+ is installed."
    exit 1
fi

echo "Using Java Compiler: $JAVAC"
rm -rf bin
mkdir -p bin

echo "Compiling TimeCapsule Java backend..."
$JAVAC -Xlint:all -d bin -sourcepath src $(find src -name "*.java")

echo "Packaging TimeCapsule.jar..."
$JAR cfe TimeCapsule.jar com.timecapsule.Main -C bin .

echo "Build successful! Run ./run.sh to start TimeCapsule."
