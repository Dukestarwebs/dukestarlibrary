import BookForm from '@/components/admin/BookForm';

export default function NewBookPage() {
  return (
    <div>
      <h1 className="font-display text-headline-md text-on-surface">Add a New Book</h1>
      <BookForm />
    </div>
  );
}
