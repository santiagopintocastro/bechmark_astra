/* Dibujos locales en coordenadas de cartel. El tamaño del lienzo se adapta a la pantalla. */
window.RelevoArt = (() => {
    const ink = '#243e35';
    function painter(c) {
        const path = (d, fill, stroke, width = 2) => {
            const p = new Path2D(d);
            if (fill) {
                c.fillStyle = fill;
                c.fill(p);
            }
            if (stroke) {
                c.strokeStyle = stroke;
                c.lineWidth = width;
                c.lineCap = c.lineJoin = 'round';
                c.stroke(p);
            }
        };
        const oval = (x, y, rx, ry, col, angle = 0) => {
            c.beginPath();
            c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
            c.fillStyle = col;
            c.fill();
        };
        const line = (d, col, w = 2) => path(d, null, col, w);
        const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
        return { path, oval, line, rect };
    }
    function landscape(c) {
        const { path, oval, line, rect } = painter(c);
        rect(-500, -500, 1600, 1300, '#b7d2bb');
        oval(438, 87, 53, 53, '#f8e394');
        path('M-25 148 Q18 130 52 138 Q106 98 144 123 Q167 108 194 121 Q223 113 249 138 L273 153Z', '#e7ecd5');
        path('M351 89 Q364 79 375 82 Q392 63 412 76 Q428 66 445 80 Q463 73 488 89Z', '#f1efcf');
        path('M-90 204 Q36 155 122 163 Q190 167 237 155 Q317 112 380 147 Q447 163 506 133 Q589 98 741 141 L741 281H-90Z', '#8ea883');
        path('M-80 217 Q73 146 179 180 Q271 215 379 167 Q493 105 676 155 L776 245 L-80 278Z', '#729775');
        path('M-90 225 Q76 154 173 189 Q256 220 335 207 Q409 199 471 171 Q552 141 726 184 L726 297 L-90 297Z', '#527d63');
        path('M-90 232 Q109 177 209 211 Q290 231 372 207 Q501 176 704 194 L704 384 L-90 384Z', '#9cad77');
        // Stone wall and small dwelling on the far hillside.
        path('M498 147l17-14 19 10v15l-36 3z', '#f0dda9');
        path('M493 149l20-20 27 12-4 5-23-9-15 15z', '#855741');
        rect(519, 147, 5, 10, '#4b6452');
        rect(504, 147, 5, 5, '#4b6452');
        path('M535 154 l28-4 1 4-31 4z', '#e3dcaf');
        const tree = (x, y, h, w, col) => {
            path('M' + x + ' ' + y + 'c' + (-w * .8) + ' 0 ' + (-w) + ' ' + (-h * .33) + ' -2 ' + (-h) + 'q' + (w * 1.6) + ' ' + (h * .75) + ' 2 ' + h + 'Z', col);
            line('M' + x + ' ' + (y + 6) + 'l-1 ' + (-h * .68), '#415b47', 1.4);
        };
        [[478, 157, 31, 9], [487, 155, 44, 9], [545, 149, 35, 8], [553, 148, 47, 9], [573, 148, 28, 8], [589, 148, 30, 7]].forEach(t => tree(...t, '#4d6e53'));
        // Curving gravel track and broad inked fields.
        path('M568 181 Q499 192 473 212 Q451 231 315 240 Q162 252 144 276 Q123 306 -83 330 L-83 402 L190 402 Q238 341 297 318 Q356 299 425 281 Q537 249 524 228 Q512 214 529 202 Q544 191 587 181Z', '#e6d9a8');
        path('M-90 233 Q12 202 111 219 Q140 226 183 224 Q102 235 24 253 L-90 278Z', '#72915e');
        path('M-35 333 Q64 312 123 309 Q91 338 -35 370Z', '#62845c');
        path('M278 368 Q345 313 459 281 Q559 248 692 239 L708 401Z', '#71955f');
        path('M406 376 Q510 310 699 288 L709 405Z', '#426e55');
        for (let i = 0; i < 8; i++) {
            const y = 162 + i * 3;
            line('M88 ' + y + 'q32 -8 63 0', '#a0b28b', .8);
        }
        // Wind strokes and swallows.
        ['M256 71q7 -3 13 3q2 -8 10 -10', 'M289 53q6 0 9 5q6 -7 13 -7', 'M96 99q5 -2 9 2q2 -4 7 -5'].forEach(s => line(s, '#496954', 2.4));
        let n = 946;
        const rand = () => ((n = n * 16807 % 2147483647) / 2147483647);
        for (let i = 0; i < 320; i++) {
            const x = rand() * 720 - 35, y = 184 + rand() * 220;
            const len = 2 + rand() * 9;
            line('M' + x + ' ' + y + 'l' + len + ' ' + (-rand() * 2.5), i % 4 ? '#6c815727' : '#f3ecc945', .7 + rand() * .7);
        }
        const grass = (x, y, s, color) => {
            c.save();
            c.translate(x, y);
            c.scale(s, s);
            path('M0 0Q-16 -5 -21 -33Q-9 -29 -2 -5Q-10 -25 -5 -47Q4 -35 2 -12Q6 -33 17 -38Q19 -22 5 -4Q17 -19 25 -17Q21 -3 0 0Z', color);
            c.restore();
        };
        grass(29, 306, 1.3, '#4f7857');
        grass(12, 285, 1.9, '#365f4b');
        grass(69, 257, .44, '#64845c');
        grass(616, 316, 1.2, '#345e4b');
        grass(647, 318, 1.7, '#284f41');
        grass(590, 310, .65, '#527653');
        grass(75, 334, .55, '#527b55');
        const flowers = (x, y, s) => {
            c.save();
            c.translate(x, y);
            c.scale(s, s);
            line('M0 0Q-1 -24 -11 -41 M1 -2Q8 -25 17 -32 M-1 -2Q-8 -15 -19 -22', '#405f45', 2.4);
            [[-11, -41], [17, -32], [-19, -22]].forEach(([a, b]) => {
                for (let k = 0; k < 5; k++)
                    oval(a + Math.cos(k * 1.257) * 3.1, b + Math.sin(k * 1.257) * 3.1, 3.8, 3.1, '#e99872');
                oval(a, b, 1.9, 1.9, '#e9d295');
            });
            c.restore();
        };
        flowers(65, 305, .94);
        flowers(604, 306, 1.15);
        flowers(549, 290, .48);
    }
    function dog(c) {
        const { path, oval, line } = painter(c);
        const fur = '#f7edcf', shade = '#d8d2ae', black = '#263e36', rust = '#a45c3d';
        c.save();
        c.translate(16, 6);
        oval(320, 278, 114, 10, '#59654c42', -.035);
        // Far legs, followed by tail and the silhouette of a running terrier.
        path('M240 213Q251 226 247 239L227 249L203 253Q199 258 190 255L182 252Q180 248 187 245L216 238L229 210Z', shade, black, 2.4);
        path('M341 204Q357 220 366 226L382 244L394 248Q400 252 395 255L383 256Q378 255 375 250L352 238Q333 229 322 214Z', shade, black, 2.4);
        path('M236 184Q208 185 190 175Q166 163 159 139Q156 129 151 134Q142 146 153 165Q163 187 191 197Q211 207 233 203Z', fur, black, 2.5);
        path('M147 147Q151 130 155 133Q158 133 160 142L166 155Q155 157 147 147Z', rust);
        path('M216 181Q236 169 263 176Q287 184 310 181Q332 179 350 158L372 133Q389 114 410 117Q425 118 431 135L435 145Q446 148 462 146Q473 146 472 153Q471 170 454 173L427 174Q415 176 407 187Q395 210 371 216Q350 221 333 215Q294 222 256 211Q245 225 233 235L223 242Q220 249 218 259L208 272Q202 276 194 273Q189 270 194 266L203 256L207 236Q208 231 220 215Q208 206 208 193Z', fur, black, 2.8);
        // Croup and saddle patches.
        path('M215 183Q230 171 250 175Q267 175 277 181Q277 194 262 197Q252 199 246 194Q235 187 226 197Q217 202 209 196Q207 189 215 183Z', rust);
        path('M274 181Q288 185 306 182Q306 191 297 194Q283 197 274 189Z', black);
        path('M334 209Q349 209 360 204Q371 210 383 219L399 212Q403 203 410 203Q417 203 417 209L415 217Q414 221 406 222L383 234Q378 236 371 232L348 222Q338 221 334 218', fur, black, 2.6);
        path('M386 121Q404 113 418 121Q427 125 429 136Q425 143 417 143Q407 143 406 132Z', rust);
        path('M383 125Q373 125 363 131Q348 143 330 139Q325 145 336 150Q353 161 370 152Q386 144 390 132Z', black, black, 2);
        line('M339 146Q352 153 368 143', '#5b6452', 2);
        oval(420, 139, 3.15, 3.6, black);
        oval(421, 138, 1, 1, '#fff6d8');
        path('M461 146Q473 143 475 149Q476 157 468 159Q462 155 461 146Z', black);
        line('M440 163Q449 169 461 162', black, 2.1);
        [[444, 154], [450, 156], [439, 157]].forEach(([x, y]) => oval(x, y, 1, 1, black));
        // Neck scarf, knot, and two tails fluttering in the breeze.
        path('M366 140Q375 156 402 173L397 182Q371 169 359 149Z', '#c75934', black, 1.9);
        path('M363 143Q347 133 325 133Q334 141 336 150Q348 148 363 146Z', '#d2653b', black, 1.8);
        path('M361 145Q349 150 333 162Q346 161 353 165L366 148Z', '#df7943', black, 1.8);
        oval(363, 146, 5, 4, '#a04c32');
        line('M369 149Q380 163 396 171', '#f4bd7b', 1.8);
        // Small accents keep the rough edges of the print visible at TV size.
        ['M223 205l5 3', 'M232 208l3 2', 'M280 210l5 1', 'M402 178l-3 5', 'M409 165l3 1', 'M239 186l4 2', 'M245 190l3 1'].forEach(s => line(s, '#8e8d70', 1.4));
        line('M194 270l5 1M201 267l-3 5M408 207l3 1M411 213l4 1', black, 1.1);
        c.restore();
    }
    function object(c, type) {
        const { path, oval, line, rect } = painter(c), dark = ink;
        if (type === 'garden') {
            // Two-tone enamel watering can with rose and curved handle.
            path('M108 53Q115 22 137 30Q161 44 131 75L121 69Q143 49 136 40Q127 32 118 57Z', '#799b82', dark, 2.4);
            path('M63 74L39 49L36 42L30 44L31 52L57 91L70 96Z', '#6e9983', dark, 2.5);
            path('M26 50Q19 50 21 41Q23 31 34 29L40 40Z', '#b6c4a0', dark, 2.3);
            path('M65 46Q85 38 114 47L124 87Q126 98 91 103Q58 105 55 95Z', '#779d83', dark, 2.8);
            oval(89, 47, 24, 5, '#395e50');
            oval(89, 46, 16, 2.5, '#263f36');
            line('M62 88Q88 95 120 83M66 54l-5 25', '#b8cbaa', 2.8);
            path('M87 71q-10 -5 -13 -14q12 1 15 10q5 -12 18 -14q-1 12 -16 18l-3 11-3-1z', '#d7dfa8');
            ['M18 45l-5 2', 'M17 51l-6 4', 'M23 56l-4 6'].forEach(s => line(s, '#4c7468', 2.5));
        }
        else if (type === 'bread') {
            c.save();
            c.translate(78, 66);
            c.rotate(-.43);
            path('M-59 8Q-66 -10 -40 -23Q-6 -36 38 -26Q69 -21 65 -1Q63 20 24 27Q-36 33 -59 8Z', '#bf8148', dark, 2.8);
            path('M-58 3Q-58 -17 -31 -24Q5 -33 38 -24Q60 -19 62 -7Q55 7 28 15Q-27 29 -58 3Z', '#e4ab66');
            [-35, -12, 12, 35].forEach((x, i) => { path('M' + (x - 8) + ' -19q14 6 13 23q-9 -9 -19 -13z', '#f7d197'); line('M' + (x - 8) + ' -18q11 6 13 21', '#95603c', 1.8); });
            for (let i = 0; i < 29; i++) {
                let x = -50 + (i * 19 % 98), y = 8 + Math.sin(i) * 6;
                line('M' + x + ' ' + y + 'l2 -1', '#a76e42', 1);
            }
            c.restore();
            ['M19 93q-1-12 9-22M23 83q-7-2-9-9M25 80q8 0 11-7'].forEach(s => line(s, '#787d51', 2));
            oval(135, 85, 3, 1.6, '#a87648');
            oval(128, 91, 2, 1.4, '#a87648');
        }
        else if (type === 'film') {
            c.save();
            c.translate(79, 66);
            c.rotate(-.12);
            path('M-43 -13h90v43q0 5-5 5h-80q-5 0-5-5Z', '#51665e', dark, 2.7);
            rect(-42, -13, 88, 10, '#ece8ca');
            [-40, -19, 2, 23].forEach(x => path('M' + x + ' -13h12l-7 10h-12Z', dark));
            c.save();
            c.translate(-43, -14);
            c.rotate(-.25);
            path('M0 -12h90v13H0Z', '#e7e5d0', dark, 2.5);
            [5, 26, 47, 68].forEach(x => path('M' + x + ' -12h12l-8 13h-12Z', '#455a50'));
            c.restore();
            oval(-37, -8, 2, 2, '#fbedd5');
            line('M-33 9h52M-33 23h21m8 0h38', '#c1ccad', 2);
            line('M29 4v11', '#c1ccad', 1.5);
            c.restore();
            ['M132 28l5-5', 'M136 36l8-1', 'M127 23l1-8'].forEach(s => line(s, '#976e57', 2.4));
        }
        else if (type === 'pet') {
            c.save();
            c.translate(-44, -36);
            c.scale(.37, .37);
            dog(c);
            c.restore();
        }
        else {
            path('M35 32l82-10 10 69-82 10Z', '#f1ddb1', dark, 2.5);
            line('M51 47l51-6M54 60l43-5M55 73l25-3', '#7b8b6a', 2.5);
            path('M76 25l19-2 2 11-19 2z', '#c08059');
        }
    }
    function stillLife(c, type) {
        const { path, oval, line, rect } = painter(c);
        // Each still life has its own setting and a common printed palette.
        if (type === 'garden') {
            rect(-500, -600, 1700, 1600, '#a9c2a9');
            rect(49, 20, 361, 197, '#6a8c77');
            rect(56, 26, 347, 184, '#d7e3c2');
            oval(315, 70, 30, 30, '#f3dfa0');
            path('M57 161Q154 93 237 143Q323 93 403 128v83H57Z', '#a7bf99');
            path('M57 176Q134 158 187 169Q313 128 403 153v59H57Z', '#809f7d');
            rect(223, 26, 7, 183, '#86a48a');
            rect(56, 110, 347, 5, '#85a18a');
            rect(38, 208, 386, 9, '#68866c');
            path('M-80 250L729 232v190H-80Z', '#d4c597');
            line('M-10 289l709-17M-32 349l740-19', '#b6aa80', 2);
            const leaf = (x, y, r, s) => {
                c.save();
                c.translate(x, y);
                c.rotate(r);
                c.scale(s, s);
                path('M0 0Q-26 -21 -34 -55Q-45 -96 -17 -100Q-9 -101 0 -89Q19 -109 36 -93Q56 -74 40 -47L29 -47L34 -36Q22 -11 0 0Z', '#416e54', '#365d48', 2);
                line('M0 -3Q7 -42 2 -84M5 -31l-22-17M5 -41l22-21M5 -55l-23-20', '#86a47a', 2.2);
                c.restore();
            };
            line('M519 245q0-80-48-134M518 244q25-78 26-125M514 240q-36-63-70-69M516 240q45-58 78-64', '#4c7656', 4);
            leaf(475, 124, -.66, .93);
            leaf(542, 139, .28, 1.10);
            leaf(458, 175, -1.03, .82);
            leaf(575, 185, .88, .84);
            path('M473 211l81-2-12 70q-29 12-55 0z', '#b87753', '#765a43', 2.3);
            path('M468 205q40-5 91-1l-2 15q-42 6-87 0z', '#cc9169', '#765a43', 2.3);
            oval(300, 289, 112, 11, '#62735345');
            c.save();
            c.translate(132, 70);
            c.scale(2.15, 2.15);
            object(c, 'garden');
            c.restore();
        }
        else if (type === 'bread') {
            rect(-500, -600, 1700, 1600, '#e4c69e');
            path('M-200 111L537 14l350 338-987 100Z', '#dfd8b8');
            c.save();
            c.transform(1, -.13, .45, .75, 0, 85);
            for (let i = -500; i < 800; i += 49)
                rect(i, -400, 12, 1200, '#9b795739');
            for (let i = -300; i < 700; i += 49)
                rect(-500, i, 1500, 12, '#9b795739');
            c.restore();
            oval(319, 202, 210, 101, '#b1a381', -.18);
            oval(315, 192, 209, 104, '#ece5c9', -.18);
            c.save();
            c.translate(315, 192);
            c.rotate(-.18);
            c.scale(1, .50);
            for (const r of [197, 188, 168])
                line('M' + (-r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0', r === 168 ? '#c2bd9a' : '#739886', r === 188 ? 4 : 2);
            c.restore();
            c.save();
            c.translate(113, 28);
            c.scale(2.6, 2.6);
            object(c, 'bread');
            c.restore();
            c.save();
            c.translate(500, 103);
            c.rotate(.7);
            line('M0 40Q8 -6 3 -66', '#67754e', 3);
            for (let i = 0; i < 5; i++) {
                oval(-4, -48 + i * 17, 5, 14, '#73805c', -.65);
                oval(13, -52 + i * 17, 5, 13, '#919869', .69);
            }
            c.restore();
        }
        else if (type === 'film') {
            rect(-500, -600, 1700, 1600, '#94b1af');
            path('M-20 19L440 45l151 259-611-3Z', '#bbcbb6');
            path('M-40 263Q166 245 306 266Q459 242 700 251v180H-40Z', '#6e8d80');
            // A folded paper popcorn carton.
            path('M415 174l101 3-13 100q-32 9-68 1Z', '#f1dcb5', '#5f6e5c', 2.8);
            path('M431 178l13 0 8 103-13-3ZM461 178h15l-1 104-14 1ZM493 178h15l-10 100-13 3Z', '#c57b58');
            for (let i = 0; i < 22; i++) {
                const x = 422 + (i * 19 % 88), y = 175 - Math.sin(i * .15) * 23 - (i % 3) * 3;
                oval(x, y, 9, 7, '#cbbd91');
                oval(x - 3, y - 3, 6, 6, '#eedbb0');
                oval(x + 3, y - 4, 5, 5, '#f7e8bc');
            }
            oval(278, 275, 137, 13, '#4e695943');
            c.save();
            c.translate(84, 46);
            c.scale(2.35, 2.35);
            object(c, 'film');
            c.restore();
            [[539, 254], [526, 267], [403, 294]].forEach(([x, y]) => { oval(x, y, 7, 4, '#c6b88e'); oval(x - 2, y - 2, 5, 4, '#f3deaf'); });
        }
        else {
            rect(-500, -600, 1700, 1600, '#bac5aa');
            oval(320, 175, 134, 134, '#d7dbb8');
            c.save();
            c.translate(132, 55);
            c.scale(2.35, 2.35);
            object(c, 'other');
            c.restore();
        }
    }
    function render(canvas, type, large = false) {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h)
            return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        const c = canvas.getContext('2d');
        c.scale(dpr, dpr);
        if (large) {
            const cover = Math.max(w / 640, h / 360);
            if (type === 'pet') {
                c.save();
                c.translate((w - 640 * cover) / 2, (h - 360 * cover) / 2);
                c.scale(cover, cover);
                landscape(c);
                c.restore();
                const s = Math.min(cover, w / 380, h / 238);
                c.translate(w * .5 - 329 * s, h * .58 - 202 * s);
                c.scale(s, s);
                dog(c);
            }
            else {
                const s = Math.min(cover, w / 475, h / 270);
                c.translate((w - 640 * s) / 2, (h - 360 * s) / 2);
                c.scale(s, s);
                stillLife(c, type);
            }
        }
        else {
            const s = Math.min(w / 160, h / 112);
            c.translate((w - 160 * s) / 2, (h - 112 * s) / 2);
            c.scale(s, s);
            object(c, type);
        }
    }
    return { render };
})();
