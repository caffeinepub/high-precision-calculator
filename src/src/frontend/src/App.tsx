import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useActor } from "@/hooks/useActor";
import { Calculator, Heart } from "lucide-react";

type Operation = "add" | "subtract" | "multiply" | "divide" | "power" | "modulo" | null;

export default function App() {
  const { actor } = useActor();
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Perform calculation using backend
  const performCalculation = useCallback(
    async (op: Operation, x: number, y: number): Promise<number | null> => {
      if (!actor) {
        toast.error("Calculator not ready");
        return null;
      }

      setIsCalculating(true);
      setError(null);

      try {
        let calculationResult: number;

        switch (op) {
          case "add":
            calculationResult = await actor.add(x, y);
            break;
          case "subtract":
            calculationResult = await actor.subtract(x, y);
            break;
          case "multiply":
            calculationResult = await actor.multiply(x, y);
            break;
          case "divide":
            if (y === 0) {
              setError("Cannot divide by zero");
              toast.error("Cannot divide by zero");
              return null;
            }
            calculationResult = await actor.divide(x, y);
            break;
          case "power":
            calculationResult = await actor.power(x, y);
            break;
          case "modulo":
            if (y === 0) {
              setError("Cannot modulo by zero");
              toast.error("Cannot modulo by zero");
              return null;
            }
            calculationResult = await actor.modulo(x, y);
            break;
          default:
            return null;
        }

        return calculationResult;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Calculation error";
        setError(errorMessage);
        toast.error(errorMessage);
        return null;
      } finally {
        setIsCalculating(false);
      }
    },
    [actor]
  );

  // Handle number button clicks
  const inputDigit = useCallback(
    (digit: string) => {
      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === "0" ? digit : display + digit);
      }
      setError(null);
    },
    [display, waitingForOperand]
  );

  // Handle decimal point
  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
    } else if (display.indexOf(".") === -1) {
      setDisplay(display + ".");
    }
  }, [display, waitingForOperand]);

  // Clear current entry
  const clearDisplay = useCallback(() => {
    setDisplay("0");
    setError(null);
  }, []);

  // All clear
  const allClear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setWaitingForOperand(false);
    setResult(null);
    setError(null);
  }, []);

  // Handle operation buttons
  const performOperation = useCallback(
    async (nextOperation: Operation) => {
      const inputValue = parseFloat(display);

      if (previousValue === null) {
        setPreviousValue(inputValue);
      } else if (operation) {
        const calculationResult = await performCalculation(operation, previousValue, inputValue);

        if (calculationResult !== null) {
          setDisplay(String(calculationResult));
          setPreviousValue(calculationResult);
          setResult(calculationResult);
        } else {
          // Error occurred, reset
          setPreviousValue(inputValue);
        }
      }

      setWaitingForOperand(true);
      setOperation(nextOperation);
    },
    [display, operation, performCalculation, previousValue]
  );

  // Handle equals button
  const performEquals = useCallback(async () => {
    const inputValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const calculationResult = await performCalculation(operation, previousValue, inputValue);

      if (calculationResult !== null) {
        setDisplay(String(calculationResult));
        setResult(calculationResult);
      }

      setPreviousValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  }, [display, operation, performCalculation, previousValue]);

  // Handle square root (unary operation)
  const performSquareRoot = useCallback(async () => {
    const inputValue = parseFloat(display);

    if (inputValue < 0) {
      setError("Cannot take square root of negative number");
      toast.error("Cannot take square root of negative number");
      return;
    }

    if (!actor) {
      toast.error("Calculator not ready");
      return;
    }

    setIsCalculating(true);
    setError(null);

    try {
      const calculationResult = await actor.sqrt(inputValue);
      setDisplay(String(calculationResult));
      setResult(calculationResult);
      setWaitingForOperand(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Calculation error";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsCalculating(false);
    }
  }, [actor, display]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key } = event;

      // Prevent default for calculator keys
      if (/^[0-9.]$/.test(key) || ["+", "-", "*", "/", "^", "%", "Enter", "Escape", "Backspace"].includes(key)) {
        event.preventDefault();
      }

      // Numbers
      if (/^[0-9]$/.test(key)) {
        inputDigit(key);
      }
      // Decimal
      else if (key === ".") {
        inputDecimal();
      }
      // Operations
      else if (key === "+") {
        performOperation("add");
      } else if (key === "-") {
        performOperation("subtract");
      } else if (key === "*") {
        performOperation("multiply");
      } else if (key === "/") {
        performOperation("divide");
      } else if (key === "^") {
        performOperation("power");
      } else if (key === "%") {
        performOperation("modulo");
      }
      // Equals
      else if (key === "Enter" || key === "=") {
        performEquals();
      }
      // Clear
      else if (key === "Escape") {
        allClear();
      } else if (key === "Backspace") {
        clearDisplay();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputDigit, inputDecimal, performOperation, performEquals, allClear, clearDisplay]);

  const getOperationSymbol = (op: Operation): string => {
    switch (op) {
      case "add":
        return "+";
      case "subtract":
        return "−";
      case "multiply":
        return "×";
      case "divide":
        return "÷";
      case "power":
        return "^";
      case "modulo":
        return "%";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster />

      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calculator className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold">High-Precision Calculator</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-center text-lg text-muted-foreground">
              Instant Calculations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Display Area */}
            <div className="mb-6 bg-muted/30 rounded-lg p-6 border border-border">
              {/* Current operation indicator */}
              {operation && previousValue !== null && (
                <div className="text-sm text-muted-foreground font-mono mb-2 flex items-center gap-2">
                  <span>{previousValue}</span>
                  <span className="text-primary font-bold">{getOperationSymbol(operation)}</span>
                </div>
              )}

              {/* Main display */}
              <div className="text-right">
                <div
                  className={`text-4xl font-mono font-bold tracking-tight break-all ${
                    error ? "text-destructive" : "text-foreground"
                  } ${isCalculating ? "opacity-50" : ""}`}
                >
                  {error || display}
                </div>
              </div>

              {/* Live result preview */}
              {!error && result !== null && !waitingForOperand && result !== parseFloat(display) && (
                <div className="text-right mt-2 text-sm text-accent font-mono animate-slide-in">
                  = {result}
                </div>
              )}
            </div>

            {/* Button Grid */}
            <div className="grid grid-cols-4 gap-2">
              {/* Row 1: Clear buttons and operations */}
              <Button
                variant="destructive"
                size="lg"
                onClick={allClear}
                className="font-semibold text-base h-14"
              >
                AC
              </Button>
              <Button
                variant="destructive"
                size="lg"
                onClick={clearDisplay}
                className="font-semibold text-base h-14"
              >
                C
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("modulo")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                %
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("divide")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                ÷
              </Button>

              {/* Row 2: 7 8 9 × */}
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("7")}
                className="font-mono text-lg h-14"
              >
                7
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("8")}
                className="font-mono text-lg h-14"
              >
                8
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("9")}
                className="font-mono text-lg h-14"
              >
                9
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("multiply")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                ×
              </Button>

              {/* Row 3: 4 5 6 − */}
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("4")}
                className="font-mono text-lg h-14"
              >
                4
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("5")}
                className="font-mono text-lg h-14"
              >
                5
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("6")}
                className="font-mono text-lg h-14"
              >
                6
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("subtract")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                −
              </Button>

              {/* Row 4: 1 2 3 + */}
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("1")}
                className="font-mono text-lg h-14"
              >
                1
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("2")}
                className="font-mono text-lg h-14"
              >
                2
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("3")}
                className="font-mono text-lg h-14"
              >
                3
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("add")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                +
              </Button>

              {/* Row 5: 0 . ^ = */}
              <Button
                variant="secondary"
                size="lg"
                onClick={() => inputDigit("0")}
                className="font-mono text-lg h-14"
              >
                0
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={inputDecimal}
                className="font-mono text-lg h-14"
              >
                .
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={() => performOperation("power")}
                className="bg-primary hover:bg-primary/90 font-semibold text-base h-14"
              >
                ^
              </Button>
              <Button
                variant="default"
                size="lg"
                onClick={performEquals}
                className="bg-accent hover:bg-accent/90 font-semibold text-base h-14"
              >
                =
              </Button>

              {/* Row 6: Square root (spans 4 columns) */}
              <Button
                variant="outline"
                size="lg"
                onClick={performSquareRoot}
                className="col-span-4 font-semibold text-base h-14"
              >
                √ Square Root
              </Button>
            </div>

            {/* Keyboard hint */}
            <div className="mt-6 text-center text-xs text-muted-foreground">
              Keyboard shortcuts: 0-9, +, −, ×, ÷, ^, %, Enter (=), Esc (AC), Backspace (C)
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur-sm py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            © 2026. Built with <Heart className="w-4 h-4 text-destructive fill-destructive" /> using{" "}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
