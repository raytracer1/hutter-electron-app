export const parallaxMapFragPars = /* glsl */`

  vec3 adjustColorSaturation(vec3 color, float saturationFactor) {
    float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;

    return vec3(
      luminance + (color.r - luminance) * saturationFactor,
      luminance + (color.g - luminance) * saturationFactor,
      luminance + (color.b - luminance) * saturationFactor
    );
  }

  float adjustHeight(float inValue) {
    float outValue = smoothstep(heightThreshold, 1.0, inValue);
    return outValue;
  }

  #ifdef USE_BASIC_PARALLAX

    vec2 CustomParallaxMap(in vec3 V, vec2 plxUV) {
      float initialHeight;

      #ifdef DISPLACEMENT_FROM_ALPHA
        initialHeight = texture2D( map, plxUV ).a;
      #elif
        initialHeight = adjustHeight(texture2D( logoHeightMap, plxUV ).r);
      #endif

      // No Offset Limitting: messy, floating output at grazing angles.
      //vec2 texCoordOffset = parallaxScale * V.xy / V.z * initialHeight;

      // Offset Limiting
      vec2 texCoordOffset = parallaxScale * V.xy * initialHeight;
      return plxUV - texCoordOffset;
    }

  #else

    vec2 CustomParallaxMap(in vec3 V, vec2 plxUV) {
      // Determine number of layers from angle between V and N
      float numLayers = mix( parallaxMaxLayers, parallaxMinLayers, abs( dot( vec3( 0.0, 0.0, 1.0 ), V ) ) );
      float layerHeight = 1.0 / numLayers;
      float currentLayerHeight = 0.0;
      // Shift of texture coordinates for each iteration
      vec2 dtex = parallaxScale * V.xy / V.z / numLayers;
      vec2 currentTextureCoords = plxUV;
      float heightFromTexture;

      #ifdef DISPLACEMENT_FROM_ALPHA

        //heightFromTexture = texture2D( map, currentTextureCoords ).a;
        heightFromTexture = blur(map, currentTextureCoords,  vec2(1.0 / 1000.0)).a;

      #else

        heightFromTexture = adjustHeight(texture2D( logoHeightMap, currentTextureCoords ).r);

      #endif

      // while ( heightFromTexture > currentLayerHeight )
      // Infinite loops are not well supported. Do a large finite
      // loop, but not too large, as it slows down some compilers.
      for (int i = 0; i < 30; i += 1) {
        if (heightFromTexture <= currentLayerHeight) {
          break;
        }

        currentLayerHeight += layerHeight;
        // Shift texture coordinates along vector V
        currentTextureCoords -= dtex;

        #ifdef DISPLACEMENT_FROM_ALPHA
          //heightFromTexture = texture2D( map, currentTextureCoords ).a;
          heightFromTexture = blur(map, currentTextureCoords,  vec2(1.0 / 1000.0)).a;
        #else
          heightFromTexture = adjustHeight(texture2D( logoHeightMap, currentTextureCoords ).r);
        #endif
      }

      #ifdef USE_STEEP_PARALLAX

        return currentTextureCoords;

      #elif defined(USE_RELIEF_PARALLAX)

        vec2 deltaTexCoord = dtex / 2.0;
        float deltaHeight = layerHeight / 2.0;
        // Return to the mid point of previous layer
        currentTextureCoords += deltaTexCoord;
        currentLayerHeight -= deltaHeight;
        // Binary search to increase precision of Steep Parallax Mapping
        const int numSearches = 5;

        for (int i = 0; i < numSearches; i += 1) {
          deltaTexCoord /= 2.0;
          deltaHeight /= 2.0;

          #ifdef DISPLACEMENT_FROM_ALPHA
            //heightFromTexture = texture2D( map, currentTextureCoords ).a;
            heightFromTexture = blur(map, currentTextureCoords,  vec2(1.0 / 1000.0)).a;
          #else
            heightFromTexture = adjustHeight(texture2D( logoHeightMap, currentTextureCoords ).r);
          #endif

          // Shift along or against vector V
          if (heightFromTexture > currentLayerHeight) { // Below the surface
            currentTextureCoords -= deltaTexCoord;
            currentLayerHeight += deltaHeight;
          } else { // above the surface
            currentTextureCoords += deltaTexCoord;
            currentLayerHeight -= deltaHeight;
          }
        }

        return currentTextureCoords;

      #elif defined(USE_OCLUSION_PARALLAX)

        vec2 prevTCoords = currentTextureCoords + dtex;
        // Heights for linear interpolation
        float nextH = heightFromTexture - currentLayerHeight;
        float prevH;

        #ifdef DISPLACEMENT_FROM_ALPHA
          //heightFromTexture = texture2D( map, prevTCoords ).a - currentLayerHeight + layerHeight;
          heightFromTexture = blur(map, prevTCoords,  vec2(1.0 / 1000.0)).a - currentLayerHeight + layerHeight;
        #else
          heightFromTexture = adjustHeight(texture2D( logoHeightMap, prevTCoords ).r) - currentLayerHeight + layerHeight;
        #endif

        // Proportions for linear interpolation
        float weight = nextH / ( nextH - prevH );
        // Interpolation of texture coordinates
        return prevTCoords * weight + currentTextureCoords * ( 1.0 - weight );

      #else // NO_PARALLAX

        return plxUV;

      #endif
    }

  #endif

  vec2 perturbUv(vec3 surfPosition, vec3 surfNormal, vec3 viewPosition, vec2 plxUV) {
    vec2 texDx = dFdx( plxUV );
    vec2 texDy = dFdy( plxUV );
    vec3 vSigmaX = dFdx( surfPosition );
    vec3 vSigmaY = dFdy( surfPosition );
    vec3 vR1 = cross( vSigmaY, surfNormal );
    vec3 vR2 = cross( surfNormal, vSigmaX );
    float fDet = dot( vSigmaX, vR1 );
    vec2 vProjVscr = ( 1.0 / fDet ) * vec2( dot( vR1, viewPosition ), dot( vR2, viewPosition ) );
    vec3 vProjVtex;
    vProjVtex.xy = texDx * vProjVscr.x + texDy * vProjVscr.y;
    vProjVtex.z = dot( surfNormal, viewPosition );
    return CustomParallaxMap( vProjVtex, plxUV );
  }
    
  vec2 dHdxy_fwd_cs(vec2 plxUv) {

    vec2 dSTdx = dFdx( plxUv );
    vec2 dSTdy = dFdy( plxUv );

    float Hll = 0.1 * texture2D( logoHeightMap, plxUv ).x;
    float dBx = 0.1 * texture2D( logoHeightMap, plxUv + dSTdx ).x - Hll;
    float dBy = 0.1 * texture2D( logoHeightMap, plxUv + dSTdy ).x - Hll;

    return vec2( dBx, dBy );
  }

  vec3 perturbNormalArb_cs(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection) {

    // normalize is done to ensure that the bump map looks the same regardless of the texture's scale
    vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
    vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
    vec3 vN = surf_norm; // normalized

    vec3 R1 = cross( vSigmaY, vN );
    vec3 R2 = cross( vN, vSigmaX );

    float fDet = dot( vSigmaX, R1 ) * faceDirection;

    vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
    return normalize( abs( fDet ) * surf_norm - vGrad );

  }

  float GizmoSquare(vec2 uv, vec2 offset, float scale) {
    float border = 0.0;
    float thickness = 0.01 * scale / 10.0;

    float xBorder = 0.5 - offset.x;
    float yBorder = 0.5 - offset.y;

    /* in square */
    if (uv.x < xBorder + thickness && uv.x > -xBorder - thickness &&
        uv.y < yBorder + thickness && uv.y > -yBorder - thickness) {
      /* left */
      if (uv.x < xBorder + thickness && uv.x >= xBorder) {
        border = 1.0;
      /* right */
      } else if (uv.x > -xBorder - thickness && uv.x <= -xBorder) {
        border = 1.0;
      }

      /* top */
      if (uv.y < yBorder + thickness && uv.y >= yBorder) {
        border = 1.0;
      /* bottom */
      } else if (uv.y > -yBorder - thickness && uv.y <= -yBorder) {
        border = 1.0;
      }
    }

    return border;
  }

  float GizmoDashedSquare(vec2 uv, vec2 offset, float scale) {
    float thickness = 0.01 * scale / 10.0;
    float dashSize = 0.1 * scale / 10.0;
    float gapSize  = 0.1 * scale / 10.0;

    int inBorder = GizmoSquare(uv, offset, scale) == 1.0 ? 1 : 0;

    float xBorder = 0.5 - offset.x;

    if (inBorder == 1) {
      float perimeterCoord;
      if (uv.x <= -xBorder || uv.x >= xBorder) {
        perimeterCoord = uv.y;  // vertical border lines
      } else {
        perimeterCoord = uv.x;  // horizontal border lines
      }

      float segment = mod(perimeterCoord, dashSize + gapSize);

      if (segment < dashSize) {
        return 0.0; // black dash
      } else {
        return 1.0; // white gap
      }
    }

    // Outside the border, return white
    return 1.0;
  }

  bool IsInsideUnitSquare(vec2 uv) {
    bool inside = uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0;
    return inside;
  }

  bool IsInsideRatioSquare(vec2 uv, vec2 ratio) {
    bool inside = uv.x > ratio.x && uv.x < 1.0 - ratio.x &&
      uv.y > ratio.y && uv.y < 1.0 - ratio.y;
    return inside;
  }

  vec2 Rotate(vec2 origin, vec2 cosAndSin) {
    vec2 rotated;
    rotated.x = origin.x * cosAndSin.x - origin.y * cosAndSin.y;
    rotated.y = origin.x * cosAndSin.y + origin.y * cosAndSin.x;

    return rotated;
  }
`

export const customMap_fragment = /* glsl */`
  vec4 sampledDiffuseColor = vec4(1.0);
  float frontFacingFloat = gl_FrontFacing ? 1.0 : 0.0;

  float posPercent = 0.0;
  vec4 offsetRatio = colorInfo.x == 1.0 ?
    linearInfo : vec4(radialInfo.x, radialInfo.y, 1.0, 1.0);
  float gradientPosX = vUv.x - offsetRatio.x;
  float gradientPosY = vUv.y - offsetRatio.y;
  float gradientX = gradientPosX * offsetRatio.z;
  float gradientY = gradientPosY * offsetRatio.w;

  float linearGradientX = colorInfo.z > 0.0 ? gradientX : gradientX - 1.0;
  float linearGradientY = colorInfo.w > 0.0 ? 1.0 - gradientY : -gradientY;
  float linearT = dot(vec2(linearGradientX, linearGradientY), vec2(colorInfo.z, colorInfo.w));

  float gradientT = length(vec2(gradientX, gradientY)) * radialInfo.z;

  posPercent = colorInfo.x == 1.0 ? linearT : gradientT;
  posPercent = clamp(posPercent, 0.0, 1.0) * 100.0;

  int i = 0, index = -1;
  int gradientCount = int(colorInfo.y);
  for (i = gradientCount - 1; i >= 0; i--) {
    index = (posPercent >= gradients[i].a && index == -1) ? i : index;
  }

  int safeIndex = index >= 0 ? (index < gradientCount - 1 ? index : gradientCount - 2) : 0;
  float colorPercent = (posPercent - gradients[safeIndex].a) / (gradients[safeIndex+1].a - gradients[safeIndex].a);
  vec3 perfcentColorRgb = mix(gradients[safeIndex].rgb, gradients[safeIndex+1].rgb, colorPercent);

  vec3 gradientColorRgb = (index != gradientCount - 1) ?
    ((index != -1) ? perfcentColorRgb : gradients[0].rgb) : gradients[index].rgb;
  diffuseColor.rgb = colorInfo.x == 0.0 ? diffuseColor.rgb : gradientColorRgb;

  #ifdef USE_MAP

    //vec2 plxUv = perturbUv( -vViewPosition, normalize( vNormal ), normalize( vViewPosition ), vMapUv );
    sampledDiffuseColor = texture2D( map, vMapUv );

  #endif

  vec4 printMask = vec4(0.0);
  float printAlpha = 0.0;
  int maskIndex = -1;

  #ifdef USE_FULLPRINT

    int fullPrintDivide = int(fullPrintInfo.z);

    #pragma unroll_loop_start
    for (int i = 0; i < FULLPRINTCOUNT; i++) {
      int x = i % fullPrintDivide;
      int y = i / fullPrintDivide;
      vec2 offset = vec2(x, y) * fullPrintInfo.w;
      printMask = texture2D(printMap, vec2(vUv.x, vUv.y) * fullPrintInfo.w + offset);
      printAlpha = frontFacingFloat * printMask.r;
      diffuseColor.rgb = mix(diffuseColor.rgb, printColors[i], printAlpha);
      maskIndex = printAlpha != 0.0 ? i : maskIndex;
    }
    #pragma unroll_loop_end

  #endif

  #ifdef ALLOW_PATTERNPRINT
  #ifdef USE_PATTERNPRINT

    vec2 disToPrintCenter = vec2(vUv.x, vUv.y) - vec2(patternPrintPosRot.x, patternPrintPosRot.y);
    vec2 printUvOrigin = disToPrintCenter * patternPrintInfo.w;
    vec2 printUvAfterRot = Rotate(printUvOrigin, vec2(patternPrintPosRot.z, patternPrintPosRot.w)) + 0.5;
    printUvAfterRot = mod(printUvAfterRot, vec2(1.0, 1.0));
    printMask = texture2D(printMap, printUvAfterRot);

    printAlpha = frontFacingFloat * (patternPrintInfo.z == 0.0 ? printMask.r : printMask.a);
    vec3 maskColor = patternPrintInfo.z == 0.0 ? printColors[0] : printMask.rgb;
    diffuseColor.rgb = mix(diffuseColor.rgb, maskColor, printAlpha);

    maskIndex = printAlpha != 0.0 ? 0 : maskIndex;

  #endif
  #endif

  #ifdef USE_STITCH1

    vec4 stitchColor = texture2D(stitchMap1, vUv);
    // blend stitch color on top of base color
    sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, stitchColor.rgb, stitchColor.a);

  #endif

  diffuseColor *= sampledDiffuseColor;

  #ifdef ALLOW_LOGO
  #if LOGO_COUNT > 0

    vec2 logoMatUv[LOGO_COUNT];
    vec2 logoUvAfterRot[LOGO_COUNT];
    vec2 logoUvAfterRotInAltas[LOGO_COUNT];
    vec2 offset[LOGO_COUNT];
    bool insideLogo[LOGO_COUNT];
    float insideLogoWithAlpha[LOGO_COUNT];
    bool insideLogoMat[LOGO_COUNT];
    vec4 newDiffuseColor = diffuseColor;
    bool shouldDiscard = false;
    float logoSideFloat = gl_FrontFacing ? 0.0 : 1.0;

    #pragma unroll_loop_start
    for (int i = 0; i < LOGO_COUNT; i++) {
      int texIndex = int(logoInfo[i].y);
      int x = texIndex % LOGO_DIVIDE;
      int y = texIndex / LOGO_DIVIDE;
      offset[i] = vec2(x, y) * LOGO_DIVIDE_P;
      vec2 disToLogoCenter = vec2(vUv.x, vUv.y) - vec2(logoPosRot[i].x, logoPosRot[i].y);
      logoMatUv[i] = mod(disToLogoCenter * logosInfo.y, vec2(LOGO_DIVIDE_P, LOGO_DIVIDE_P)) + offset[i];
      vec2 logoUvOrigin = disToLogoCenter * logoInfo[i].z;
      logoUvAfterRot[i] = Rotate(logoUvOrigin, vec2(logoPosRot[i].z, logoPosRot[i].w)) + 0.5;
      logoUvAfterRot[i].x = logoInfo[i].x == 1.0 ? 1.0 - logoUvAfterRot[i].x : logoUvAfterRot[i].x;
      logoUvAfterRotInAltas[i] = logoUvAfterRot[i] * LOGO_DIVIDE_P + offset[i];

      // if (logoMat[i].z == 3.0 || logoMat[i].z == 4.0) {
      //   logoUvAfterRotInAltas[i] = perturbUv( -vViewPosition, normalize( vNormal ),
      //     normalize( vViewPosition ), logoUvAfterRotInAltas[i] );
      // }

      bool isSide = (logoSideFloat == logoInfo[i].x) ? true : false;
      insideLogo[i] = IsInsideRatioSquare(logoUvAfterRot[i], vec2(logoOffset[i].x, logoOffset[i].y));

      if (insideLogo[i]) {
        vec4 logoColor = texture2D(logoMap, logoUvAfterRotInAltas[i]);
        insideLogoWithAlpha[i] = logoColor.a;
        shouldDiscard = (insideLogoWithAlpha[i] != 0.0 && logoMat2[i].y == 1.0) ?
          true : shouldDiscard;

        insideLogo[i] = isSide;
        insideLogoWithAlpha[i] *= isSide ? 1.0 : 0.0;
        insideLogoMat[i] = (insideLogoWithAlpha[i] * logoMat[i].z != 0.0) ? true : false;

        if (insideLogoWithAlpha[i] != 0.0) {
          vec3 logoColorRgb = mix(logoColor.rgb, logoSetColor[i].rgb, logoSetColor[i].a);
          vec3 finalColorRgb = mix(newDiffuseColor.rgb, logoColorRgb, logoMat[i].x);
          
          if (logoMat[i].y == 1.0) {
            vec4 matColor = texture2D(logoBasecolorMap, logoMatUv[i]);
            finalColorRgb = mix(finalColorRgb, matColor.rgb, logoMat[i].y);
            finalColorRgb = mix(finalColorRgb, logoColorRgb * matColor.rgb, logoMat[i].x * logoMat[i].y);
          }

          newDiffuseColor.rgb = mix(newDiffuseColor.rgb, finalColorRgb, insideLogoWithAlpha[i]);
          newDiffuseColor.a = mix(newDiffuseColor.a, insideLogoWithAlpha[i],
            insideLogoWithAlpha[i] * logoMat2[i].x);
        }
      } else if (isSide && (int(logosInfo.x) == i) && (radialInfo.w != 1.0)) {
        float border = GizmoSquare(logoUvOrigin, vec2(logoOffset[i].z, logoOffset[i].w), logoInfo[i].z);
        float borderDash = GizmoDashedSquare(logoUvOrigin, vec2(logoOffset[i].z, logoOffset[i].w), logoInfo[i].z);
        newDiffuseColor.rgb = mix(newDiffuseColor.rgb, vec3(borderDash), border);   // square border line

        //gizmo buttons
        vec2 gixmoUv = disToLogoCenter * 40.0 + vec2(0.5, 0.5);
        gixmoUv.x = logoInfo[i].x == 1.0 ? 1.0 - gixmoUv.x : gixmoUv.x;
        float gizmoRatioX = 40.0 * (1.0 - 2.0 * logoOffset[i].z) / logoInfo[i].z;
        float gizmoRatioY = 40.0 * (1.0 - 2.0 * logoOffset[i].w) / logoInfo[i].z;
        vec2 pDeleteUv = gixmoUv + vec2(gizmoRatioX / 2.0 + 0.3, -gizmoRatioY / 2.0 - 0.3);
        vec2 pRotateUv = gixmoUv + vec2(-gizmoRatioX / 2.0 - 0.3, gizmoRatioY / 2.0 + 0.3);
        vec2 pScaleUv = gixmoUv + vec2(-gizmoRatioX / 2.0 - 0.3, -gizmoRatioY / 2.0 - 0.3);
        vec2 pCopyUv = gixmoUv + vec2(gizmoRatioX / 2.0 + 0.3, gizmoRatioY / 2.0 + 0.3);

        vec2 finalPUv = vec2(0.0);
        bool insideGizmoIcon = true;
        if (IsInsideUnitSquare(pDeleteUv)) {
          finalPUv = pDeleteUv / 4.0 + vec2(0.0, 0.25);
        } else if (IsInsideUnitSquare(pRotateUv)) {
          finalPUv = pRotateUv / 4.0 + vec2(0.25, 0.0);;
        } else if (IsInsideUnitSquare(pScaleUv)) {
          finalPUv = pScaleUv / 4.0 + vec2(0.25, 0.25);
        } else if (IsInsideUnitSquare(pCopyUv)) {
          finalPUv = pCopyUv / 4.0;
        } else {
          insideGizmoIcon = false;
        }

        if (insideGizmoIcon) {
          vec4 pcol = texture2D(logoIcon, finalPUv);
          newDiffuseColor.rgb = mix(newDiffuseColor.rgb, pcol.rgb, pcol.a);
        }
      }
    }
    #pragma unroll_loop_end

    if (shouldDiscard) {
      discard;
    }

    diffuseColor = newDiffuseColor;

  #endif
  #endif

  /* radial icon */
  #ifdef USE_RADIAL_ICON

    bool isRadialGradient = colorInfo.x == 2.0 ? true : false;
    vec2 radialIconUv = vec2(gradientPosX, gradientPosY) * 20.0 + vec2(0.5, 0.5);
    bool isInsideRadial = IsInsideUnitSquare(radialIconUv) ? isRadialGradient : false;
    if (isInsideRadial) {
      vec4 radialIconColor = texture2D(logoIcon, radialIconUv / 2.0 + vec2(0.5, 0.5));
      diffuseColor.rgb = mix(diffuseColor.rgb, radialIconColor.rgb, radialIconColor.a);
    }
  
  #endif
`

export const customRoughnessmap_fragment = /* glsl */`
  float roughnessFactor = roughness;
  vec4 aorm = vec4(1.0);

  #if defined(USE_ROUGHNESSMAP)

    vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv ); 
    // reads channel G, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
    roughnessFactor *= texelRoughness.g;

  #endif

  #ifdef USE_MATAORM

    aorm = texture2D( aormMap, vMapUv );

  #endif

  #ifdef ALLOW_LOGO
  #if LOGO_COUNT > 0

    vec4 newAorm = aorm;

    #pragma unroll_loop_start
    for (int i = 0; i < LOGO_COUNT; i++) {
      if (insideLogoMat[i]) {
        vec4 logoAorm = texture2D(logoAormMap, logoMatUv[i]);
        newAorm = logoAorm;
      }
    }
    #pragma unroll_loop_end
    aorm = newAorm;

  #endif
  #endif

  roughnessFactor *= aorm.g;
`

export const customMetalnessmap_fragment = /* glsl */`
  float metalnessFactor = metalness;

  #if defined(USE_METALNESSMAP)

    vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
    // reads channel B, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
    metalnessFactor *= texelMetalness.b;

  #endif

  metalnessFactor *= aorm.b;
`

export const customNormal_FragMaps = /* glsl */`

  #ifdef USE_NORMALMAP_OBJECTSPACE

    // overrides both flatShading and attribute normals
    normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
    vec3 normal1 = texture2D( normalMap1, vNormalMapUv ).xyz * 2.0 - 1.0;
    normal = normalize(vec3(normal.rg + normal1.rg, normal.b * normal1.b));

    #ifdef FLIP_SIDED

      normal = - normal;

    #endif

    #ifdef DOUBLE_SIDED

      normal = normal * faceDirection;

    #endif

    normal = normalize( normalMatrix * normal );

  #elif defined(USE_NORMALMAP_TANGENTSPACE)
    int changeNormal = 0;
    vec3 mapN = vec3(0.0, 0.0, 1.0);

    #ifdef USE_MATNORMAL

      mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
      mapN.xy *= normalScale;
      changeNormal = 1;

    #endif

    #ifdef USE_NORMAL1

      vec3 normal1 = texture2D( normalMap1, vUv).xyz * 2.0 - 1.0;
      mapN = normalize(vec3(mapN.rg + normal1.rg, mapN.b * normal1.b));
      changeNormal = 1;

    #endif

    #ifdef USE_KNITPRINT

      vec3 knitNormal = texture2D( knitMap, vUv).xyz * 2.0 - 1.0;
      mapN = normalize(vec3(mapN.rg + knitNormal.rg, mapN.b * knitNormal.b));
      changeNormal = 1;

    #endif

    #ifdef ALLOW_LOGO
    #if LOGO_COUNT > 0

      float useLogoNormal = 0.0;
      vec3 logoMapN = vec3(0.);

      #pragma unroll_loop_start
      for (int i = 0; i < LOGO_COUNT; i++) {
        if (insideLogo[i]) {
          float useCurLogoNormal = 0.0;
          vec3 curLogoMapN = vec3(0.);
          float sideReverse = logoInfo[i].x == 1.0 ? -1.0 : 1.0;
          float heightAlpha = 0.0;

          if (logoMat[i].w == 1.0) {
            vec4 heightNormal = texture2D( logoHeightNormalMap, logoUvAfterRotInAltas[i] );
            heightAlpha = heightNormal.a;
            vec3 heightMapN = heightNormal.xyz * 2.0 - 1.0;
            heightMapN.xy = Rotate(heightMapN.xy, vec2(logoPosRot[i].z, logoPosRot[i].w * sideReverse));
            curLogoMapN = heightMapN * heightAlpha;
            useCurLogoNormal = heightAlpha != 0.0 ? 1.0 : 0.0;
          }
          
          if (insideLogoMat[i]) {
            vec3 matMapN = texture2D( logoNormalMap, logoMatUv[i] ).xyz * 2.0 - 1.0;
            vec3 matWithHeightMapN = normalize(vec3(curLogoMapN.rg + matMapN.rg, curLogoMapN.b * matMapN.b));
            curLogoMapN = mix(matMapN, matWithHeightMapN, heightAlpha != 0.0 ? 1.0 : 0.0);
            useCurLogoNormal = 1.0;
          }

          curLogoMapN.y *= sideReverse;

          useLogoNormal = useCurLogoNormal != 0.0 ? 1.0 : useLogoNormal;
          logoMapN = mix(logoMapN, curLogoMapN, useCurLogoNormal);
        }
      }
      #pragma unroll_loop_end

      mapN = mix(mapN, logoMapN, useLogoNormal);
      changeNormal = useLogoNormal != 0.0 ? 1 : changeNormal;

    #endif
    #endif

    vec3 newNormal = normalize( tbn * mapN );
    normal = changeNormal == 1 ? newNormal : normal;

  #elif defined(USE_BUMPMAP)

    normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd_cs(), faceDirection );

  #endif

  //normal = perturbNormalArb_cs( - vViewPosition, normal, dHdxy_fwd_cs(plxUv), faceDirection );
  //normal = normalize( normalMatrix * normal );
`

export const customEmissivemap_fragment = /* glsl */`
  #ifdef USE_EMISSIVEMAP

    vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );

    totalEmissiveRadiance *= emissiveColor.rgb;

  #endif

  bool keepEmissive = false;

  if (blinkState.x == 1.0) {
    keepEmissive = maskIndex == 0 ? true : false;
  } else if (blinkState.x >= 2.0) {
    keepEmissive = maskIndex == int(blinkState.x - 2.0) ? true : false;
  } else {
    keepEmissive = maskIndex == -1 ? true : false;
  }

  totalEmissiveRadiance = keepEmissive ? totalEmissiveRadiance : vec3(0.0);
`

export const customLights_physical_pars_fragment = /* glsl */`
  vec3 safeNormalize(vec3 v) {
    float len2 = dot(v, v);
    return (len2 > 1e-7) ? normalize(v) : vec3(0.0, 0.0, 0.0);
  }
  vec3 BRDF_OrenNayar( const in vec3 diffuseColor, const in vec3 normal, const in vec3 viewDir,
    const in vec3 lightDir, const in float roughness ) {

    float sigma = roughness * 1.5708;
    float sigma2 = sigma * sigma;

    float NdotL = max(0.0, dot(normal, lightDir));
    float NdotV = max(0.0, dot(normal, viewDir));

    float thetaI = acos( clamp(NdotL, 0.0, 1.0) );
    float thetaR = acos( clamp(NdotV, 0.0, 1.0) );

    float alpha = max(thetaI, thetaR);
    float beta = clamp(min(thetaI, thetaR), 0.0, 1.55);

    vec3 v_perp_n = safeNormalize(viewDir - normal * NdotV);
    vec3 l_perp_n = safeNormalize(lightDir - normal * NdotL);

    float cos_phi_diff = dot(l_perp_n, v_perp_n);
    cos_phi_diff = clamp(cos_phi_diff, -1.0, 1.0);

    float A = 1.0 - (0.5 * sigma2) / (sigma2 + 0.33);
    float B = 0.45 * sigma2 / (sigma2 + 0.09);

    float orenNayar = A + B * max(0.0, cos_phi_diff) * sin(alpha) * tan(beta);
    orenNayar = max(0.0, orenNayar);

    return diffuseColor * orenNayar * RECIPROCAL_PI;
  }

  void RE_Direct_Scattering(const in IncidentLight directLight, const in vec2 uv, const in vec3 geometryPosition,
    const in vec3 geometryNormal, const in vec3 geometryViewDir, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {

    vec3 thicknessColor = vec3(0.0);
    #ifdef USE_TRANSMISSION
      thicknessColor = subSurfaceColor * material.thickness;
    #endif
    vec3 scatteringHalf = normalize(directLight.direction + (geometryNormal * subSurfaceDistortion));
    float scatteringDot = pow(saturate(dot(geometryViewDir, -scatteringHalf)), subSurfacePower) * subSurfaceScale;
    vec3 scatteringIllu = (scatteringDot + subSurfaceAmbient) * thicknessColor;
    reflectedLight.directDiffuse += scatteringIllu * subSurfaceAttenuation * directLight.color;

  }

  vec3 caculateSheenColor(vec3 color) {
    return mix(color, vec3(1.0), 0.2) * matInfo.x;
  }
`

export const custom_aomap_fragment = /* glsl */`
  #if defined(USE_AOMAP)

    // reads channel R, compatible with a combined OcclusionRoughnessMetallic (RGB) texture
    float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;

    ambientOcclusion *= aorm.r;

    reflectedLight.indirectDiffuse *= ambientOcclusion;

    #if defined(USE_CLEARCOAT)
      clearcoatSpecularIndirect *= ambientOcclusion;
    #endif

    #if defined(USE_SHEEN)
      sheenSpecularIndirect *= ambientOcclusion;
    #endif

    #if defined( USE_ENVMAP ) && defined( STANDARD )

      float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );

      reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );

    #endif

  #endif
`