// CRC32 implementation matching the C# version
class Crc32 {
    static POLYNOMIAL = 0xedb88320;
    static SEED = 0xffffffff;
    static table = Crc32.makeTable();

    static makeTable() {
        const table = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let entry = i;
            for (let j = 0; j < 8; j++) {
                if ((entry & 1) === 1) {
                    entry = (entry >>> 1) ^ Crc32.POLYNOMIAL;
                } else {
                    entry = entry >>> 1;
                }
            }
            table[i] = entry;
        }
        return table;
    }

    static compute(buffer) {
        let crc = Crc32.SEED;
        for (let i = 0; i < buffer.length; i++) {
            crc = (crc >>> 8) ^ Crc32.table[(buffer[i] ^ crc) & 0xff];
        }
        return (crc ^ Crc32.SEED) >>> 0;
    }
}

let currentBuffer = null;

document.getElementById('btnOpen').addEventListener('click', () => {
    document.getElementById('fileInput').click();
});

document.getElementById('fileInput').addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            currentBuffer = new Uint8Array(e.target.result);
            loadData();
        };
        reader.readAsArrayBuffer(file);
    }
});

function loadData() {
    if (!currentBuffer) return;
    const view = new DataView(currentBuffer.buffer);

    // Save File 1
    // lives: 0x34DF (2 bytes, little-endian)
    document.getElementById('box_file1_lives').value = view.getUint16(0x34DF, true);
    // star coins: 0x34E1 (2 bytes, little-endian)
    document.getElementById('box_file1_coins').value = view.getUint16(0x34E1, true);
    // start as: 0x2B7A (1 byte)
    document.getElementById('p1_start_as').value = view.getUint8(0x2B7A);
    // itembox: 0x2B7C (1 byte)
    document.getElementById('p1_itembox').value = view.getUint8(0x2B7C);

    // Save File 2
    // lives: 0x3E62
    document.getElementById('box_file2_lives').value = view.getUint16(0x3E62, true);
    // star coins: 0x3E64
    document.getElementById('box_file2_coins').value = view.getUint16(0x3E64, true);
    // start as: 0x34FD
    document.getElementById('p2_start_as').value = view.getUint8(0x34FD);
    // itembox: 0x34FF
    document.getElementById('p2_itembox').value = view.getUint8(0x34FF);

    // Save File 3
    // lives: 0x47E5
    document.getElementById('box_file3_lives').value = view.getUint16(0x47E5, true);
    // star coins: 0x47E7
    document.getElementById('box_file3_coins').value = view.getUint16(0x47E7, true);
    // start as: 0x3E80
    document.getElementById('p3_start_as').value = view.getUint8(0x3E80);
    // itembox: 0x3E82
    document.getElementById('p3_itembox').value = view.getUint8(0x3E82);
}

document.getElementById('btnSave').addEventListener('click', () => {
    if (!currentBuffer) {
        alert("No savegame selected");
        return;
    }
    saveData();
    fixCrc32();
    downloadFile();
});

function saveData() {
    const view = new DataView(currentBuffer.buffer);

    // Save File 1
    view.setUint16(0x34DF, parseInt(document.getElementById('box_file1_lives').value), true);
    view.setUint16(0x34E1, parseInt(document.getElementById('box_file1_coins').value), true);
    view.setUint8(0x2B7A, parseInt(document.getElementById('p1_start_as').value));
    view.setUint8(0x2B7C, parseInt(document.getElementById('p1_itembox').value));
    if (document.getElementById('unlock_worlds_s1').checked) {
        for (let i = 0; i < 4; i++) view.setUint8(0x2B8C + i, 0xFF);
    }

    // Save File 2
    view.setUint16(0x3E62, parseInt(document.getElementById('box_file2_lives').value), true);
    view.setUint16(0x3E64, parseInt(document.getElementById('box_file2_coins').value), true);
    view.setUint8(0x34FD, parseInt(document.getElementById('p2_start_as').value));
    view.setUint8(0x34FF, parseInt(document.getElementById('p2_itembox').value));
    if (document.getElementById('unlock_worlds_s2').checked) {
        for (let i = 0; i < 4; i++) view.setUint8(0x350F + i, 0xFF);
    }

    // Save File 3
    view.setUint16(0x47E5, parseInt(document.getElementById('box_file3_lives').value), true);
    view.setUint16(0x47E7, parseInt(document.getElementById('box_file3_coins').value), true);
    view.setUint8(0x3E80, parseInt(document.getElementById('p3_start_as').value));
    view.setUint8(0x3E82, parseInt(document.getElementById('p3_itembox').value));
    if (document.getElementById('unlock_worlds_s3').checked) {
        for (let i = 0; i < 4; i++) view.setUint8(0x3E92 + i, 0xFF);
    }
}

function fixCrc32() {
    const dataToHash = currentBuffer.slice(0x04);
    const crc = Crc32.compute(dataToHash);
    const view = new DataView(currentBuffer.buffer);
    view.setUint32(0, crc, true); // Little-endian CRC32 at the beginning
}

function downloadFile() {
    const blob = new Blob([currentBuffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GameData';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    alert("Data saved");
}

// WIP Warning as in original app
document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
        if (e.target.checked) {
            if (!confirm("This is a WIP Option.\nMake sure you have a backup of your savegame")) {
                e.target.checked = false;
            }
        }
    });
});
