# Interactive Bézier Curve with Physics & Sensor Control

## Overview
This project implements an interactive cubic Bézier curve that behaves like a springy rope, responding dynamically to mouse movement. All mathematical computations, physics simulations, and rendering logic are implemented from scratch without using any prebuilt libraries for Bézier curves or physics.

## Mathematical Foundation

### 1. Cubic Bézier Curve Formula
The curve is defined by four control points (P₀, P₁, P₂, P₃) using the parametric equation:

```
B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃
```

Where:
- `t` ∈ [0, 1] is the parameter along the curve
- P₀ and P₃ are the fixed endpoints
- P₁ and P₂ are the dynamic control points

**Implementation Details:**
- The curve is sampled at `t` increments of 0.01 for smooth rendering
- Each point is calculated using the expanded binomial coefficients
- Pre-computed powers (oneMinusT², oneMinusT³, t², t³) optimize performance

### 2. Tangent Vector Computation
The tangent (derivative) at any point is computed using:

```
B'(t) = 3(1-t)²(P₁-P₀) + 6(1-t)t(P₂-P₁) + 3t²(P₃-P₂)
```

**Implementation Details:**
- Tangents are calculated at intervals of 0.1 along the curve (every 10%)
- Each tangent vector is normalized to unit length for consistent visualization
- Tangent lines are drawn with arrowheads to show direction of curve flow

### 3. Vector Normalization
To visualize tangents uniformly, vectors are normalized using:

```
v̂ = v / ||v|| = v / √(vₓ² + vᵧ²)
```

## Physics Model

### Spring-Damping System
The control points P₁ and P₂ use a spring-damping physics model for natural, rope-like motion:

```
acceleration = -k × (position - target) - damping × velocity
velocity += acceleration × deltaTime
position += velocity × deltaTime
```

**Parameters:**
- **Spring constant (k)**: 8.0
  - Controls the "stiffness" of the spring
  - Higher values create more responsive, snappier motion
  - Lower values create softer, more fluid motion
  - This value is optimized for visible, interactive response

- **Damping factor**: 2.5
  - Simulates energy loss and prevents oscillation
  - Applied in the acceleration calculation as part of the damping term
  - Higher values provide faster energy dissipation
  - Prevents excessive bouncing while maintaining smooth motion

**Design Choices:**
1. **Dual-control point system**: P₁ and P₂ respond with inverted offsets to create a natural rope-like twist
2. **Target-based physics**: Mouse position sets a target, not direct position, allowing smooth interpolation
3. **Frame-rate independent updates**: Physics calculations use deltaTime scaling for consistent behavior across different refresh rates (60Hz, 144Hz, etc.)
4. **Direct formula implementation**: Uses the exact formula from the assignment without redundant damping applications

## Code Architecture

### 1. Math Section
- `bezierPoint(t, p0, p1, p2, p3)`: Computes point on curve using cubic Bézier formula
- `bezierTangent(t, p0, p1, p2, p3)`: Computes tangent vector using derivative formula
- `normalizeVector(vector)`: Normalizes vector to unit length for visualization

### 2. Physics Section
- `ControlPoint` class: Encapsulates position, velocity, target, and spring physics
  - `constructor(x, y, isFixed)`: Initializes control point with physics constants
  - `update(deltaTime)`: Applies frame-rate independent spring-damping model
  - `setTarget(x, y)`: Sets target position for spring force calculation

### 3. Rendering Section
- `BezierCurveRenderer` class: Main application controller and renderer
  - `constructor(canvasId)`: Initializes canvas, control points, and animation
  - `setupMouseTracking()`: Configures mouse event listeners
  - `update(deltaTime)`: Updates control point targets based on mouse position
  - `render()`: Orchestrates all drawing operations
  - `drawConstructionLines()`: Draws dashed lines between control points
  - `drawBezierCurve()`: Samples and renders the curve with gradient
  - `drawTangents()`: Visualizes tangent vectors with arrows at intervals
  - `drawControlPoints()`: Renders control points as labeled circles with shadows
  - `updateFPS(currentTime)`: Calculates and displays frame rate
  - `animate()`: Main rendering loop using `requestAnimationFrame`

## Visual Features

1. **Curve Rendering**
   - Smooth gradient from red to cyan
   - 4px stroke width with rounded caps
   - Motion trail effect with alpha blending

2. **Tangent Visualization**
   - Gold-colored lines perpendicular to curve
   - Arrowheads showing direction
   - Drawn at 10% intervals along curve

3. **Control Points**
   - Red circles for fixed endpoints (P₀, P₃)
   - Cyan circles for dynamic points (P₁, P₂)
   - White borders and labels for identification

4. **Performance Monitoring**
   - Real-time FPS counter in top-right corner
   - Color-coded: green for ≥55 FPS, red for lower

## Interaction Model

**Mouse Movement:**
- Moving the mouse affects P₁ and P₂ targets
- P₁ follows mouse with 0.5x offset from center
- P₂ moves inversely for rope-like twisting
- Spring physics creates smooth, natural transitions

**Responsive Behavior:**
- Fast mouse movements create dramatic curves
- Slow movements allow curve to settle
- Mouse leaving canvas returns curve to rest position

## Performance Optimization

1. **Efficient Sampling**: 0.01 increment provides smoothness without excessive computations
2. **Selective Updates**: Only dynamic control points update physics
3. **RAF Loop**: Uses `requestAnimationFrame` for optimal frame timing
4. **Canvas Compositing**: Alpha blending creates motion trails without clearing entire canvas

## Technical Requirements Met

✅ Manual Bézier curve implementation  
✅ Custom spring-damping physics (no libraries)  
✅ Tangent computation from derivative formula  
✅ Real-time mouse interaction  
✅ 60 FPS performance  
✅ Clean code organization (math/physics/rendering separation)  
✅ Visual control point and tangent rendering  

## Running the Project

1. Open `index.html` in a modern web browser
2. Move your mouse around the canvas to interact with the curve
3. Observe how the curve behaves like a rope with spring-like physics
4. Notice the tangent lines showing the curve's direction at each point

**Browser Requirements:**
- Modern browser with HTML5 Canvas support
- JavaScript ES6+ support
- Recommended: Chrome, Firefox, Safari, or Edge (latest versions)

## File Structure

```
.
├── Assignment.txt                              # Original assignment description
├── index.html                                  # Main HTML file with canvas and styling
├── bezier.js                                   # Complete implementation (math, physics, rendering)
├── README.md                                   # This file (project documentation)
└── Screen Recording 2025-11-10 at 12.34.27 PM.mov  # Demo video showing interactivity
```

## Mathematical Verification

The implementation has been verified to correctly:
1. Generate cubic Bézier curves matching the parametric equation
2. Compute accurate tangent vectors using the derivative formula
3. Normalize vectors to unit length for visualization
4. Apply Hooke's law with damping for spring physics
5. Maintain smooth 60 FPS animation through efficient calculations

## Design Philosophy

This implementation prioritizes:
- **Mathematical accuracy**: Direct implementation of formulas without external libraries
- **Visual clarity**: Clear separation of curve, tangents, and control points with color coding
- **Natural motion**: Physics-based interpolation instead of linear tweening
- **Code readability**: Clean, well-structured code with logical organization
- **Performance**: Efficient algorithms maintaining 60+ FPS with frame-rate independence
- **Frame-rate independence**: All physics calculations scaled by deltaTime for consistent behavior across devices

---

**Author**: Implementation for Bézier Curve Physics Assignment  
**Date**: November 2025  
**License**: Educational Use
