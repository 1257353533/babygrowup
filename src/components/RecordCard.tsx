interface RecordCardProps {
  record: {
    id: string;
    content: string;
    type: string;
    media_url: string | null;
    event_time: string;
  };
}

export default function RecordCard({ record }: RecordCardProps) {
  return (
    <div className="border-b pb-4">
      <p className="text-gray-900">{record.content}</p>
      {record.type === 'image' && record.media_url && (
        <div className="mt-2">
          <img
            src={record.media_url}
            alt="记录图片"
            className="max-w-full h-auto rounded-md"
            style={{ maxHeight: '300px' }}
          />
        </div>
      )}
      <p className="text-sm text-gray-500 mt-1">
        {new Date(record.event_time).toLocaleString()}
      </p>
    </div>
  );
}
