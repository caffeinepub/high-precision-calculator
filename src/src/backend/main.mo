import Float "mo:core/Float";
import Runtime "mo:core/Runtime";

actor {
  public func add(x : Float, y : Float) : async Float {
    x + y;
  };

  public func subtract(x : Float, y : Float) : async Float {
    x - y;
  };

  public func multiply(x : Float, y : Float) : async Float {
    x * y;
  };

  public func divide(x : Float, y : Float) : async Float {
    if (y == 0) {
      Runtime.trap("Cannot divide by zero");
    } else {
      x / y;
    };
  };

  public func power(x : Float, y : Float) : async Float {
    Float.pow(x, y);
  };

  public func sqrt(x : Float) : async Float {
    if (x < 0) {
      Runtime.trap("Cannot calculate square root of a negative number");
    } else {
      Float.sqrt(x);
    };
  };

  public func modulo(x : Float, y : Float) : async Float {
    if (y == 0) {
      Runtime.trap("Cannot divide by zero");
    } else {
      x % y;
    };
  };
};
