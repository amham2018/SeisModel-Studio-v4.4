import json
from pathlib import Path
import numpy as np
import pyarrow.parquet as pq
import segyio
p=Path("test-output")
expected=json.loads((p/"expected.json").read_text())
c=expected["c"]
a=np.asarray(expected["arr"],dtype=np.float32).reshape(c["ny"],c["nx"],c["ns"])
np.testing.assert_array_equal(np.load(p/"model.npy",allow_pickle=False),a)
t=pq.read_table(p/"model.parquet")
np.testing.assert_array_equal(t["amplitude"].to_numpy(),a.ravel())
np.testing.assert_array_equal(t["sample_index"].to_numpy(),np.tile(np.arange(c["ns"]),c["nx"]*c["ny"]))
np.testing.assert_array_equal(t["inline"].to_numpy(),np.repeat(c["il"]+np.arange(c["ny"])*c["step"],c["nx"]*c["ns"]))
np.testing.assert_array_equal(t["crossline"].to_numpy(),np.tile(np.repeat(c["xl"]+np.arange(c["nx"])*c["step"],c["ns"]),c["ny"]))
np.testing.assert_allclose(t["time_s"].to_numpy(),np.tile(np.arange(c["ns"])*c["dt"]/1000,c["nx"]*c["ny"]))
with segyio.open(str(p/"model.sgy"),ignore_geometry=True) as f:
    assert f.tracecount==c["nx"]*c["ny"]
    assert f.bin[segyio.BinField.Format]==5
    assert f.bin[segyio.BinField.Interval]==round(c["dt"]*1000)
    np.testing.assert_array_equal(f.trace.raw[:],a.reshape(-1,c["ns"]))
    assert f.header[0][segyio.TraceField.INLINE_3D]==c["il"]
    assert f.header[0][segyio.TraceField.CROSSLINE_3D]==c["xl"]
print("Independent NumPy, PyArrow and segyio read-back passed")
