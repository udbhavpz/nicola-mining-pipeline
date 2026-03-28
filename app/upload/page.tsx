import UploadPipeline from './UploadPipeline';

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f0f6fc]">Upload &amp; Analyze</h1>
        <p className="text-sm text-[#8b949e] mt-1">
          Drop your drill hole files here. The pipeline will classify, parse, and validate them in real time.
        </p>
      </div>
      <UploadPipeline />
    </div>
  );
}
