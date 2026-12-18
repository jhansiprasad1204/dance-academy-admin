/** Native modal semantics with a separate confirmation step for destructive actions. */
export function showDialog(title: string, message: string, action?: string, requireReason = false): Promise<string | null> {
  const dialog = document.createElement('dialog');
  dialog.className = 'academy-dialog';
  dialog.setAttribute('aria-label', title);
  const heading = document.createElement('h2');
  heading.textContent = title;
  const body = document.createElement('p');
  body.textContent = message;
  dialog.append(heading, body);

  const reason = document.createElement('textarea');
  if (requireReason) {
    reason.required = true;
    reason.maxLength = 500;
    reason.placeholder = 'Reason for the student (required)';
    reason.setAttribute('aria-label', 'Rejection reason');
    reason.oninput = () => reason.setCustomValidity('');
    dialog.append(reason);
  }

  const controls = document.createElement('footer');
  const cancel = document.createElement('button');
  cancel.className = 'btn btn-secondary';
  cancel.textContent = action ? 'Cancel' : 'Close';
  cancel.onclick = () => dialog.close();
  controls.append(cancel);
  if (action) {
    const accept = document.createElement('button');
    accept.className = 'btn btn-primary';
    accept.textContent = action;
    accept.onclick = () => {
      if (requireReason && !reason.value.trim()) {
        reason.setCustomValidity('Enter a reason for the student.');
        reason.reportValidity();
        return;
      }
      dialog.close('confirmed');
    };
    controls.append(accept);
  }
  dialog.append(controls);
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === 'confirmed' ? reason.value.trim() : null);
    };
    dialog.showModal();
    if (requireReason) reason.focus();
  });
}
