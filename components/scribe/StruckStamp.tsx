type StruckStampProps = {
  message: string;
};

export function StruckStamp({ message }: StruckStampProps) {
  return (
    <div className="struck-stamp" role="status">
      <div className="struck-stamp__mark">STRUCK BY THE EXPEDITION COMMITTEE</div>
      <p>{message}</p>
    </div>
  );
}
