
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="theme-color" content="#17251e">

  <title>The Veil of Eldoria</title>

  <style>
    * {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #17251e;
      font-family: Georgia, serif;
      touch-action: none;
    }

    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    #game-title {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      color: #e8d8a8;
      font-size: 19px;
      letter-spacing: 3px;
      text-shadow: 0 2px 8px #000;
      pointer-events: none;
      white-space: nowrap;
      z-index: 10;
    }
  </style>

  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"
    }
  }
  </script>
</head>

<body>
  <div id="game-title">THE VEIL OF ELDORIA</div>

  <script type="module" src="./src/main.js"></script>
</body>
</html>
